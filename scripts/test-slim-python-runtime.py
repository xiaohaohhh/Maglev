import importlib.util
import io
import pathlib
import unittest
import zipfile


spec = importlib.util.spec_from_file_location("slim_runtime", pathlib.Path(__file__).with_name("slim-python-runtime.py"))
slim = importlib.util.module_from_spec(spec)
spec.loader.exec_module(slim)


class ZipSymlinkTests(unittest.TestCase):
    def test_relative_link_is_resolved_inside_archive(self):
        data = io.BytesIO()
        with zipfile.ZipFile(data, "w") as archive:
            archive.writestr("usr/lib/libexample.so.1", b"not an ELF")
            link = zipfile.ZipInfo("usr/lib/libexample.so")
            link.create_system = 3
            link.external_attr = 0o120777 << 16
            archive.writestr(link, "libexample.so.1")
        data.seek(0)
        with zipfile.ZipFile(data) as archive:
            self.assertEqual(slim.problems(archive, archive.namelist()), [])
            self.assertIn("not in the zip", slim.problems(archive, ["usr/lib/libexample.so"])[0])


if __name__ == "__main__":
    unittest.main()
