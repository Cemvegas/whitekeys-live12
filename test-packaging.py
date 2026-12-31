"""Publication regression checks isolated from the real installation."""
import importlib.util
import json
from pathlib import Path
import shutil
import struct
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch
import zipfile

spec = importlib.util.spec_from_file_location('packaging', Path(__file__).with_name('package-development.py'))
packaging = importlib.util.module_from_spec(spec)
spec.loader.exec_module(packaging)


def chunks(data):
    while data:
        tag, size = struct.unpack_from('>4sI', data)
        if not 8 <= size <= len(data):
            raise ValueError('Invalid Max chunk size')
        yield tag, data[8:size]
        data = data[size:]


class PublicationTests(unittest.TestCase):
    def test_packager_rejects_broken_host_scale_notifications(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            for name in packaging.REQUIRED:
                (root / name).parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(packaging.ROOT / name, root / name)
            source = root / 'WhiteKeys Live 12.maxpat'
            original = source.read_text()
            for failure in ('wrong receiver', 'missing connection'):
                with self.subTest(failure=failure):
                    device = json.loads(original)
                    p = device['patcher']
                    if failure == 'wrong receiver':
                        receiver = next(b['box'] for b in p['boxes'] if b['box'].get('text') == 'receive whitekeys_scale_v1')
                        receiver['text'] = 'receive unrelated'
                    else:
                        p['lines'] = [line for line in p['lines'] if line['patchline']['source'][0] != 'scalepush']
                    source.write_text(json.dumps(device))
                    subprocess.run([sys.executable, 'build-amxd.py'], cwd=root, check=True, capture_output=True)
                    with patch.object(packaging, 'ROOT', root), self.assertRaisesRegex(ValueError, 'Host scale'):
                        packaging.integrity()

    def test_packager_rejects_overlapping_or_disconnected_keyboard_controls(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            for name in packaging.REQUIRED:
                (root / name).parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(packaging.ROOT / name, root / name)
            source = root / 'WhiteKeys Live 12.maxpat'
            original = source.read_text()
            for failure in ('overlap', 'disconnected', 'wrong view', 'persisted view'):
                with self.subTest(failure=failure):
                    device = json.loads(original)
                    p = device['patcher']
                    boxes = {entry['box']['id']: entry['box'] for entry in p['boxes']}
                    if failure == 'overlap':
                        boxes['sourceinfo']['presentation_rect'] = boxes['status']['presentation_rect']
                    elif failure == 'disconnected':
                        p['lines'] = [line for line in p['lines'] if line['patchline']['source'][0] != 'playmsg']
                    elif failure == 'wrong view':
                        boxes['editmsg']['text'] = 'viewselect 0'
                    else:
                        boxes['play']['parameter_enable'] = 1
                    source.write_text(json.dumps(device))
                    subprocess.run([sys.executable, 'build-amxd.py'], cwd=root, check=True, capture_output=True)
                    with patch.object(packaging, 'ROOT', root), self.assertRaisesRegex(ValueError, 'panel|keyboard'):
                        packaging.integrity()

    def test_standalone_contains_the_patch_and_each_production_script(self):
        source = packaging.ROOT
        editable = json.loads((source / 'WhiteKeys Live 12.maxpat').read_bytes())
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            for name in packaging.JS:
                (root / name).write_bytes((source / name).read_bytes())
            with patch.object(packaging, 'ROOT', root):
                packaging.publish_standalone(editable)
            output = root / 'outputs' / 'standalone'
            self.assertEqual(list(output.iterdir()), [output / packaging.DEVICE])
            device = (output / packaging.DEVICE).read_bytes()

        self.assertEqual(struct.unpack_from('<4sI4s4sII4sI', device),
                         (b'ampf', 4, b'mmmm', b'meta', 4, 7, b'ptch', len(device) - 32))
        payload = device[32:]
        magic, offset, directory = struct.unpack_from('>4sIQ', payload)
        self.assertEqual((magic, offset), (b'mx@c', 16))
        [(tag, entries)] = chunks(payload[directory:])
        self.assertEqual(tag, b'dlst')
        files = {}
        for tag, entry in chunks(entries):
            self.assertEqual(tag, b'dire')
            fields = dict(chunks(entry))
            name = fields[b'fnam'].rstrip(b'\0').decode()
            self.assertNotIn(name, files)
            self.assertEqual(int.from_bytes(fields[b'of32'], 'big'), offset)
            size = int.from_bytes(fields[b'sz32'], 'big')
            files[name] = payload[offset:offset + size]
            offset += size
            expected = (b'JSON', 0x11) if name == packaging.DEVICE else (b'TEXT', 0)
            self.assertEqual((fields[b'type'], int.from_bytes(fields[b'flag'], 'big')), expected)
        self.assertEqual(offset, directory)
        main = files.pop(packaging.DEVICE)
        self.assertTrue(main.endswith(b'\0'))
        frozen = json.loads(main[:-1])
        project = frozen['patcher']['project']
        self.assertEqual(project['readonly'], 1)
        self.assertEqual(set(project['contents']['code']), packaging.JS)
        self.assertEqual(frozen['patcher']['boxes'], editable['patcher']['boxes'])
        self.assertEqual(frozen['patcher']['lines'], editable['patcher']['lines'])
        self.assertEqual(files, {name: (source / name).read_bytes() for name in packaging.JS})

    def test_current_installation_belongs_to_project_root(self):
        with tempfile.TemporaryDirectory() as directory:
            source = Path(directory) / 'project'
            source.mkdir()
            def package(output):
                with zipfile.ZipFile(output, 'w') as bundle:
                    bundle.writestr('WhiteKeysLive12/MANIFEST.json', json.dumps({'source_commit': 'new-commit'}))
                    for name in packaging.JS | {'WhiteKeys Live 12.amxd'}:
                        bundle.writestr('WhiteKeysLive12/' + name, b'new content')
            with patch.object(packaging, 'ROOT', source), patch.object(packaging, 'package', package):
                packaging.publish_current()
            self.assertTrue((source / 'current' / 'MANIFEST.json').is_file())
            self.assertFalse((source.parent / 'current').exists())

    def test_failed_promotion_restores_previous_installation(self):
        with tempfile.TemporaryDirectory() as directory:
            workspace = Path(directory)
            source = workspace
            current = workspace / 'current'
            current.mkdir()
            previous = json.dumps({'source_commit': 'old-commit'})
            (current / 'MANIFEST.json').write_text(previous)
            (current / 'device.amxd').write_bytes(b'previous installation')
            original_rename = Path.rename
            def rename(path, target):
                if path.name == '.current-staging':
                    raise OSError('simulated promotion failure')
                return original_rename(path, target)
            def package(output):
                with zipfile.ZipFile(output, 'w') as bundle:
                    bundle.writestr('WhiteKeysLive12/MANIFEST.json', json.dumps({'source_commit': 'new-commit'}))
                    for name in packaging.JS | {'WhiteKeys Live 12.amxd'}:
                        bundle.writestr('WhiteKeysLive12/' + name, b'new content')
            with patch.object(packaging, 'ROOT', source), patch.object(packaging, 'package', package), patch.object(Path, 'rename', rename):
                with self.assertRaisesRegex(OSError, 'simulated promotion failure'):
                    packaging.publish_current()
            self.assertTrue(current.is_dir())
            self.assertEqual((current / 'device.amxd').read_bytes(), b'previous installation')
            self.assertEqual((current / 'MANIFEST.json').read_text(), previous)
            self.assertFalse((workspace / '.current-staging').exists())
            self.assertEqual(list((workspace / 'archive').iterdir()), [])

if __name__ == '__main__':
    unittest.main()
