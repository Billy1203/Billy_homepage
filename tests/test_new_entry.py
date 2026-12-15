"""Exercise the authoring command in a temporary site without modifying real articles."""
from pathlib import Path
from shutil import copy2, copytree
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest

ROOT = Path(__file__).resolve().parents[1]


class NewEntryTest(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.site = Path(temp.name)
        (self.site / "scripts").mkdir()
        copy2(ROOT / "scripts/new_entry.py", self.site / "scripts")
        copytree(ROOT / "_templates", self.site / "_templates")

    def create(self, *args, succeeds=True):
        result = subprocess.run([sys.executable, "scripts/new_entry.py", *args], cwd=self.site,
                                capture_output=True, text=True)
        self.assertEqual(result.returncode == 0, succeeds, result.stderr)
        if succeeds:
            return Path(result.stdout.strip())

    def test_zh_and_duplicate(self):
        args = ("plog", "bay-walk", "--date", "2026-12-15", "--title-zh", '深圳湾 "散步"', "--type", "essay")
        article = self.create(*args)
        self.assertEqual(article, self.site / "_plogs/2026/12-15-bay-walk/index.md")
        text = article.read_text(encoding="utf-8")
        self.assertIn('title: "深圳湾 \\"散步\\""', text)
        self.assertIn('type: "essay"', text)
        self.assertNotIn('class="lang-', text)
        self.assertNotIn("published: false", text)
        article.write_text("Edited", encoding="utf-8")
        self.create(*args, succeeds=False)
        self.assertEqual(article.read_text(encoding="utf-8"), "Edited")

    def test_bilingual_and_draft(self):
        paper = self.create("publication", "vision", "--title", "Vision", "--title-zh", "视觉")
        text = paper.read_text(encoding="utf-8")
        self.assertIn('\ntitle_zh: "视觉"', text)
        for lang in ("en", "zh"):
            self.assertIn(f'<div class="lang-{lang}" markdown="1">', text)
        project = self.create("project", "demo", "--title", "Demo", "--draft")
        self.assertIn("\npublished: false\n---", project.read_text(encoding="utf-8"))

    def test_symlinked_year(self):
        collection = self.site / "_projects"
        collection.mkdir()
        (collection / "2026").symlink_to(self.site, target_is_directory=True)
        self.create("project", "demo", "--date", "2026-12-15", "--title", "Demo", succeeds=False)
        self.assertFalse((self.site / "12-15-demo").exists())

    def test_invalid_input(self):
        for args in [("../escape", "--title", "A"), ("demo", "--date", "2026-02-29", "--title", "A"),
                     ("demo", "--title", " ")]:
            self.create("plog", *args, succeeds=False)
        self.assertFalse((self.site / "_plogs").exists())


if __name__ == "__main__":
    unittest.main()
