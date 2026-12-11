"""Read exact little-endian NPY mesh arrays without NumPy in Blender."""
import ast
import struct
import zipfile


def read_mesh_array(archive, name, dtype):
    if dtype not in ('<f4', '<i4'):
        raise ValueError('unsupported mesh dtype')
    with archive.open(name + '.npy') as stream:
        if stream.read(6) != b'\x93NUMPY':
            raise ValueError('invalid NPY magic')
        version = tuple(stream.read(2))
        if version == (1, 0):
            length = struct.unpack('<H', stream.read(2))[0]
        elif version in ((2, 0), (3, 0)):
            length = struct.unpack('<I', stream.read(4))[0]
        else:
            raise ValueError('unsupported NPY version')
        if length > 65536:
            raise ValueError('NPY header too large')
        header = ast.literal_eval(stream.read(length).decode('utf-8' if version == (3, 0) else 'latin1'))
        shape = header.get('shape')
        if header.get('descr') != dtype or header.get('fortran_order') is not False or not isinstance(shape, tuple) or len(shape) != 2 or type(shape[0]) is not int or shape[0] < 1 or shape[1] != 3:
            raise ValueError('unexpected mesh array format: ' + name)
        raw = stream.read()
        if len(raw) != shape[0] * 12:
            raise ValueError('mesh array byte length: ' + name)
    rows = list(struct.iter_unpack('<fff' if dtype == '<f4' else '<iii', raw))
    return raw, rows
