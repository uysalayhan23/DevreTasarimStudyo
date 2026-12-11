"""K4: exact mesh export, Cycles render and additive offline candidate packaging.
Run export/integrate in Python; run render inside Blender. No production-tree writes.
"""
import base64, hashlib, json, re, sys, shutil, zipfile
from pathlib import Path

ORDER = ('motor', 'motor-detail', 'abb', 'trafo', 'trafo-detail', 'zigzag')
COUNTS = dict(zip(ORDER, (180820,126496,18016,228496,45400,225684)))
BASE_SHA = 'c369eef4b31d40955e51bcbea7e5cbeb6794ff2fa15729096bfbfbed80d74637'
GLB_SHA = '7960899ec31b0ac0647e419763e45eb4a0f8eb9f1b9b7c42d407bc86e5f3e737'
W,H=3840,2496

def sha(b): return hashlib.sha256(b).hexdigest()
def need(ok, why):
    if not ok: raise ValueError(why)
def put(p, obj): p.write_text(json.dumps(obj,indent=2,ensure_ascii=False),encoding='utf-8')

def export(product, work):
    import numpy as np, vtk, trimesh
    from vtk.util.numpy_support import numpy_to_vtk, vtk_to_numpy
    product=product.resolve(); work.mkdir(parents=True,exist_ok=True)
    raw=(product/'index.html').read_bytes(); need(sha(raw)==BASE_SHA,'base HTML identity')
    glb=base64.b64decode(re.search(rb'data:model/gltf-binary;base64,([A-Za-z0-9+/=]+)',raw)[1],validate=True)
    need(sha(glb)==GLB_SHA,'GLB identity'); (work/'reference.glb').write_bytes(glb)
    sys.path[:0]=[str(product/'kanit'),str(product/'kanit/montaj-kesitleri')]
    import render_k4 as k, render_detail as d
    # Exact material choices in the previous native studio scene; values illustrative.
    M=dict(k.M)
    M.update({'steel':((.48,.50,.53),1,.43),'shaft':((.76,.79,.82),1,.22),'copper':((.90,.54,.31),1,.29),'copper2':((.77,.37,.16),1,.37),'cast':((.15,.25,.32),0,.46),'cut':((.62,.65,.68),1,.36),'aluminium':((.77,.80,.83),1,.32),'bearing':((.66,.69,.73),1,.23),'paper':((.67,.48,.25),0,.77),'enamel':((.72,.26,.08),.82,.26),'black':((.06,.07,.08),0,.58),'plate':((.67,.70,.73),1,.32),'floor':((.60,.63,.66),0,.88)})
    def abb():
        scene=trimesh.load(work/'reference.glb',force='scene',process=False);s=k.Scene()
        for node in scene.graph.nodes_geometry:
            trans,name=scene.graph[node];g=scene.geometry[name]
            v=(trimesh.transform_points(g.vertices,trans)*1000-np.array([165.75,0,0]))/40
            f=np.asarray(g.faces,dtype=np.int64);pts=vtk.vtkPoints();pts.SetData(numpy_to_vtk(v,deep=True))
            cells=vtk.vtkCellArray();cells.SetData(numpy_to_vtk(np.arange(0,3*len(f)+1,3,dtype=np.int64),deep=True),numpy_to_vtk(f.ravel(),deep=True))
            p=vtk.vtkPolyData();p.SetPoints(pts);p.SetPolys(cells);s.add(name.rsplit('-',1)[0],p)
        return s
    summary={}
    for key in ORDER:
        labels=None
        if key=='motor': s,cam,target,scale=k.motor(),(10,-13,8),(0,0,2),3.55
        elif key in ('trafo','zigzag'):
            s,labels=k.transformer(key=='zigzag');cam=(8,-15,7.6) if key=='trafo' else (3,-17,7);target=(0,-.25,2.35);scale=3.45
        elif key=='motor-detail': s,cam,target,scale=d.motor(),(9,-10,7.5),(0,0,2.12),3.2
        elif key=='trafo-detail': s,cam,target,scale=d.trafo(),(7,-11,7),(0,0,2.5),3.05
        else: s,cam,target,scale=abb(),(-12,-13,10),(0,0,2.3),3.8
        # Extend only the studio ground; product vertices are unchanged.
        s.box('floor',(0,0,-.055),(200,200,.10)); arrays={};parts={}
        for mat, meshes in s.parts.items():
            a=vtk.vtkAppendPolyData();[a.AddInputData(p) for p in meshes];a.Update()
            tr=vtk.vtkTriangleFilter();tr.SetInputConnection(a.GetOutputPort())
            n=vtk.vtkPolyDataNormals();n.SetInputConnection(tr.GetOutputPort());n.SetFeatureAngle(32);n.ConsistencyOn();n.SplittingOn();n.Update();p=n.GetOutput()
            v=np.ascontiguousarray(vtk_to_numpy(p.GetPoints().GetData()),dtype=np.float32)
            f=np.ascontiguousarray(vtk_to_numpy(p.GetPolys().GetConnectivityArray()).reshape(-1,3),dtype=np.int32)
            norm=np.ascontiguousarray(vtk_to_numpy(p.GetPointData().GetNormals()),dtype=np.float32)
            need(len(v)==len(norm) and f.min()>=0 and f.max()<len(v) and np.isfinite(v).all() and np.isfinite(norm).all(),key+'/'+mat+' mesh')
            arrays.update({mat+'_v':v,mat+'_f':f,mat+'_n':norm})
            parts[mat]={'triangles':len(f),'parts':len(meshes),'mesh_sha256':sha(v.tobytes()+f.tobytes()+norm.tobytes()),'material':M[mat]}
        need(sum(x['triangles'] for x in parts.values())==COUNTS[key],key+' triangle count')
        if key=='zigzag': need(len(labels)==16 and len(s.stats['preset_links'])==9,'zigzag source')
        np.savez_compressed(work/(key+'.npz'),**arrays)
        meta={'key':key,'camera':cam,'target':target,'scale':scale,'labels':labels or {},'parts':parts,'geometry':s.stats,'source_html_sha256':BASE_SHA,'glb_sha256':GLB_SHA}
        put(work/(key+'.json'),meta);summary[key]={'triangles':COUNTS[key],'npz_sha256':sha((work/(key+'.npz')).read_bytes()),'metadata_sha256':sha((work/(key+'.json')).read_bytes())}
        print('EXPORTED',key,COUNTS[key],flush=True)
    put(work/'export.json',summary)

def render(work,key):
    import bpy
    sys.path.insert(0,str(Path(__file__).resolve().parent))
    from mesh_reader import read_mesh_array
    from mathutils import Vector
    from bpy_extras.object_utils import world_to_camera_view
    m=json.loads((work/(key+'.json')).read_text()); data=zipfile.ZipFile(work/(key+'.npz'))
    bpy.ops.wm.read_factory_settings(use_empty=True);scene=bpy.context.scene
    scene.render.engine='CYCLES';scene.cycles.device='CPU';scene.cycles.samples=32
    scene.cycles.use_adaptive_sampling=True;scene.cycles.adaptive_threshold=.045;scene.cycles.adaptive_min_samples=8
    scene.cycles.use_denoising=True;scene.cycles.max_bounces=8;scene.cycles.diffuse_bounces=4;scene.cycles.glossy_bounces=4
    scene.render.resolution_x=W;scene.render.resolution_y=H;scene.render.resolution_percentage=100
    scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGB';scene.render.film_transparent=False
    scene.world=bpy.data.worlds.new('Neutral studio');scene.world.use_nodes=True
    scene.world.node_tree.nodes['Background'].inputs['Color'].default_value=(.55,.58,.62,1)
    scene.world.node_tree.nodes['Background'].inputs['Strength'].default_value=.35
    try: scene.view_settings.view_transform='AgX'
    except ValueError: scene.view_settings.view_transform='Filmic'
    for name,p in m['parts'].items():
        vb,v=read_mesh_array(data,name+'_v','<f4')
        fb,f=read_mesh_array(data,name+'_f','<i4')
        nb,n=read_mesh_array(data,name+'_n','<f4')
        need(sha(vb+fb+nb)==p['mesh_sha256'],name+' mesh hash')
        mesh=bpy.data.meshes.new(name);mesh.from_pydata(v,[],f);mesh.update()
        need(len(mesh.polygons)==p['triangles'],name+' triangle count')
        for poly in mesh.polygons: poly.use_smooth=True
        if hasattr(mesh,'use_auto_smooth'): mesh.use_auto_smooth=True
        mesh.normals_split_custom_set_from_vertices(n)
        obj=bpy.data.objects.new(name,mesh);scene.collection.objects.link(obj)
        mat=bpy.data.materials.new(name);mat.use_nodes=True;obj.data.materials.append(mat)
        nodes=mat.node_tree.nodes;links=mat.node_tree.links;b=nodes.get('Principled BSDF');col,metal,rough=p['material']
        b.inputs['Base Color'].default_value=(*col,1);b.inputs['Metallic'].default_value=metal;b.inputs['Roughness'].default_value=rough
        if name in ('cast','copper','copper2','enamel'):
            coat=b.inputs.get('Coat Weight') or b.inputs.get('Clearcoat')
            if coat: coat.default_value=.30 if name=='enamel' else .10
        # Surface-only micro-roughness; no displaced geometry or measured BRDF claim.
        if name!='floor':
            tex=nodes.new('ShaderNodeTexNoise');tex.inputs['Scale'].default_value=95 if name in ('cast','paper','ins') else 145
            tex.inputs['Detail'].default_value=2
            coords=nodes.new('ShaderNodeTexCoord');links.new(coords.outputs['Object'],tex.inputs['Vector'])
            bump=nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.15 if name in ('cast','paper','ins') else .05
            bump.inputs['Distance'].default_value=.004 if name in ('cast','paper','ins') else .001
            links.new(tex.outputs['Fac'],bump.inputs['Height']);links.new(bump.outputs['Normal'],b.inputs['Normal'])
    data.close()
    target=Vector(m['target']);camera=bpy.data.cameras.new('Original orthographic camera');cam=bpy.data.objects.new('Camera',camera);scene.collection.objects.link(cam)
    cam.location=m['camera'];cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler();camera.type='ORTHO';camera.ortho_scale=2*m['scale']*W/H;scene.camera=cam
    for i,(pos,power,size) in enumerate([((3,-6,9),1800,5),((-6,-1,5),950,4),((1,5,8),2000,5)]):
        light=bpy.data.lights.new('Softbox '+str(i),'AREA');light.energy=power;light.shape='DISK';light.size=size
        obj=bpy.data.objects.new(light.name,light);scene.collection.objects.link(obj);obj.location=pos;obj.rotation_euler=(target-obj.location).to_track_quat('-Z','Y').to_euler()
    bpy.context.view_layer.update();xy={}
    for name,pos in m['labels'].items():
        c=world_to_camera_view(scene,cam,Vector(pos));need(0<c.x<1 and 0<c.y<1,key+' label outside image');xy[name]=[float(c.x*W),float((1-c.y)*H)]
    path=work/(key+'.png');scene.render.filepath=str(path.resolve())
    denoise_fallback=False
    print('CYCLES RENDER START',key,bpy.app.version_string,flush=True)
    try:
        result=bpy.ops.render.render(write_still=True)
    except RuntimeError as exc:
        if 'Build without OpenImageDenoiser' not in str(exc):
            raise
        # Debian/Ubuntu Blender can have Cycles but lack the OIDN backend.
        # Preserve native light transport; compensate with more samples.
        denoise_fallback=True
        scene.cycles.use_denoising=False
        scene.cycles.samples=96
        scene.cycles.adaptive_threshold=.02
        scene.cycles.adaptive_min_samples=16
        print('OIDN unavailable; native Cycles sampling fallback',key,flush=True)
        result=bpy.ops.render.render(write_still=True)
    need('FINISHED' in result and path.is_file() and path.stat().st_size>1000,'render missing or incomplete')
    print('CYCLES RENDER COMPLETE',key,sha(path.read_bytes()),flush=True)
    put(work/(key+'-cycles.json'),{'engine':scene.render.engine,'blender':bpy.app.version_string,'resolution':[W,H],'samples_max':scene.cycles.samples,'adaptive_threshold':scene.cycles.adaptive_threshold,'denoise':scene.cycles.use_denoising,'denoise_fallback':denoise_fallback,'labels':xy,'png_sha256':sha(path.read_bytes()),'mesh_npz_sha256':sha((work/(key+'.npz')).read_bytes()),'geometry_status':'unchanged instructional mesh; ABB nominal dimensions only; not original vendor CAD or measured material'})

def integrate(product,work,out):
    from PIL import Image,ImageDraw,ImageFont
    import io
    need(not out.exists(),'refusing overwrite');shutil.copytree(product,out)
    original=(product/'index.html').read_bytes();need(sha(original)==BASE_SHA,'base HTML identity')
    evidence=out/'kanit/cycles';evidence.mkdir();(evidence/'onceki-index.html').write_bytes(original)
    new=[];rows={}
    for key in ORDER:
        r=json.loads((work/(key+'-cycles.json')).read_text());p=work/(key+'.png')
        need(r['engine']=='CYCLES' and sha(p.read_bytes())==r['png_sha256'] and sha((work/(key+'.npz')).read_bytes())==r['mesh_npz_sha256'],key+' render provenance')
        im=Image.open(p).convert('RGB');need(im.size==(W,H),key+' resolution')
        if key=='zigzag':
            need(len(r['labels'])==16,'zigzag labels');draw=ImageDraw.Draw(im);font=ImageFont.truetype('DejaVuSans-Bold.ttf',48)
            for name,(x,y) in r['labels'].items():
                b=draw.textbbox((x,y),name,font=font,anchor='mm');draw.rounded_rectangle((b[0]-8,b[1]-5,b[2]+8,b[3]+5),radius=5,fill=(246,248,250));draw.text((x,y),name,font=font,fill=(23,45,61),anchor='mm')
        dest=evidence/(key+'.jpg');im.save(dest,quality=94,subsampling=0);b=dest.read_bytes();new.append(b)
        shutil.copy2(work/(key+'-cycles.json'),evidence);shutil.copy2(work/(key+'.json'),evidence)
        rows[key]={'sha256':sha(b),'bytes':len(b),'resolution':[W,H]}
    pat=rb'data:image/jpeg;base64,[A-Za-z0-9+/=]+';need(len(re.findall(pat,original))==6,'base image count')
    it=iter(new);updated=re.sub(pat,lambda _:b'data:image/jpeg;base64,'+base64.b64encode(next(it)),original)
    need(re.sub(pat,b'<JPEG>',updated)==re.sub(pat,b'<JPEG>',original),'non-image code changed')
    for m,b in zip(re.findall(pat,updated),new):
        raw=base64.b64decode(m.split(b',',1)[1],validate=True);need(raw==b,'embedded JPEG identity');im=Image.open(io.BytesIO(raw));im.load();need(im.size==(W,H),'embedded JPEG size')
    (out/'index.html').write_bytes(updated)
    put(evidence/'acceptance.json',{'base_sha256':BASE_SHA,'index_sha256':sha(updated),'non_image_bytes_identical':True,'six_native_cycles_images':rows,'Q1':'historical ABB 8/8 nominal constraints only','Q2':'Cycles physical light transport; independent comparison, original manufacturer CAD and measured material remain open','Q3':'code and source topology identical; visual review required','Q4':'Windows acceptance not yet recorded'})
    shutil.copy2(work/'export.json',evidence)
    put(out/'MANIFEST.json',{p.relative_to(out).as_posix():{'bytes':p.stat().st_size,'sha256':sha(p.read_bytes())} for p in sorted(out.rglob('*')) if p.is_file() and p.name!='MANIFEST.json'})
    archive=out.with_suffix('.zip')
    with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
        for p in sorted(out.rglob('*')):
            if p.is_file():z.write(p,p.relative_to(out).as_posix())
    with zipfile.ZipFile(archive) as z:need(z.testzip() is None,'archive CRC')
    print('CANDIDATE',sha(updated),'ZIP',sha(archive.read_bytes()),flush=True)

if __name__=='__main__':
    argv=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:]
    mode,*args=argv
    if mode=='export':export(*map(Path,args))
    elif mode=='render':render(Path(args[0]),args[1])
    elif mode=='integrate':integrate(*map(Path,args))
    else:raise ValueError(mode)
