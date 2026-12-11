"""Ensure the GitHub Project onboarding inventory is consistent and non-destructive."""
import contextlib
import io
import unittest

from scripts.sync_github_project import (
    load_inventory, project_from_url, desired_status, sync,
)

class ProjectPortfolioTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data=load_inventory()

    def test_inventory_has_all_original_open_issues(self):
        issues={item["number"] for item in self.data["items"]
                if item["kind"]=="issue"}
        self.assertEqual(len(issues),26)
        for n in (1,3,4,5,6,9,13,17,18,19,20,21,22,23,24,25,26,27,
                  28,29,30,31,32,33,34,35):
            self.assertIn(n,issues)

    def test_done_means_actually_merged_pr(self):
        prs={item["number"] for item in self.data["items"]
             if item["kind"]=="pull_request"}
        self.assertEqual(prs,{2,7,8,10,11,15,16})
        self.assertNotIn(12,prs)
        self.assertNotIn(14,prs)
        self.assertTrue(all(i["status"]=="Done" for i in self.data["items"]
                            if i["kind"]=="pull_request"))

    def test_no_physical_tasks_marked_done(self):
        self.assertTrue(all(i["status"]!="Done" for i in self.data["items"]
                            if i["kind"]=="issue"))

    def test_valid_project_url_parser(self):
        self.assertEqual(
            project_from_url("https://github.com/users/matthiasklauser/projects/42"),
            ("matthiasklauser",42))
        self.assertEqual(
            project_from_url("https://github.com/orgs/robotics/projects/3"),
            ("robotics",3))

    def test_invalid_project_url_rejected(self):
        for url in ("", "https://github.com/owner/repo", "https://evil.example/42",
                    "https://github.com/users/a/projects/0xB"):
            with self.subTest(url=url):
                with self.assertRaises(ValueError):
                    project_from_url(url)

    def test_status_translation_to_default_github_project(self):
        fields={"Status":{"options":[
            {"name":"Todo"},{"name":"In Progress"},{"name":"Done"}]}}
        self.assertEqual(desired_status("Backlog",fields),"Todo")
        self.assertEqual(desired_status("Ready",fields),"Todo")
        self.assertEqual(desired_status("Review",fields),"In Progress")
        self.assertEqual(desired_status("Blocked",fields),"Todo")
        self.assertEqual(desired_status("Done",fields),"Done")

    def test_dry_run_never_requires_auth_or_updates_remote(self):
        with contextlib.redirect_stdout(io.StringIO()) as buffer:
            result=sync(self.data,"matthiasklauser",1,apply=False)
        self.assertEqual(result["planned"],33)
        self.assertEqual(result["added"],0)
        self.assertIn("DRY RUN",buffer.getvalue())

    def test_project_not_falsely_marked_connected(self):
        self.assertEqual(self.data["project"]["board_link_status"],"NOT_CONNECTED")
        self.assertIsNone(self.data["project"]["url"])

if __name__=="__main__":
    unittest.main()
