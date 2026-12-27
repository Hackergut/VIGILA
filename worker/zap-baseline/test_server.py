import os
import unittest
from unittest.mock import patch

import server


class DomainScopeTests(unittest.TestCase):
    def setUp(self):
        self.allowed = {"example.com"}
        self.patcher = patch.object(server, "ALLOWED", self.allowed)
        self.patcher.start()

    def tearDown(self):
        self.patcher.stop()

    def test_zap_execution_is_disabled_without_egress_isolation(self):
        with patch.dict(os.environ, {}, clear=True):
            self.assertFalse(server.egress_policy_ready())

    def test_zap_execution_requires_explicit_allowlisted_egress_policy(self):
        with patch.dict(os.environ, {"VIGILA_ZAP_EGRESS_POLICY": "allowlisted-hosts-only"}):
            self.assertTrue(server.egress_policy_ready())

    def test_rejects_domain_not_in_allowlist(self):
        with self.assertRaises(PermissionError):
            server.validate_domain("not-allowed.example")

    def test_rejects_invalid_hostname(self):
        with self.assertRaises(ValueError):
            server.validate_domain("127.0.0.1")

    def test_rejects_private_dns_answers(self):
        answers = [(None, None, None, None, ("10.0.0.5", 443))]
        with patch.object(server.socket, "getaddrinfo", return_value=answers):
            with self.assertRaises(PermissionError):
                server.validate_domain("example.com")

    def test_accepts_allowlisted_public_dns_answer(self):
        answers = [(None, None, None, None, ("93.184.216.34", 443))]
        with patch.object(server.socket, "getaddrinfo", return_value=answers):
            self.assertEqual(server.validate_domain("example.com"), "example.com")


if __name__ == "__main__":
    unittest.main()
