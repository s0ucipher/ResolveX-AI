import pytest
from fastapi.testclient import TestClient
from backend.main import app


@pytest.fixture(scope="module", autouse=True)
def _ensure_tables(test_client):
    pass


def test_simple_jwt_register_login_and_me(test_client):
    reg_res = test_client.post("/api/auth/register", json={
        "name": "Simple Auth Student",
        "email": "simple_student@college.edu",
        "password": "Password123!"
    })
    assert reg_res.status_code == 201
    data = reg_res.json()
    assert data["user"]["role"] == "user"
    token = data["access_token"]

    me_res = test_client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me_res.status_code == 200
    assert me_res.json()["email"] == "simple_student@college.edu"

    # Student cannot access admin routes
    admin_res = test_client.get("/api/admin/complaints", headers={"Authorization": f"Bearer {token}"})
    assert admin_res.status_code == 403

    # Login works with same credentials
    login_res = test_client.post("/api/auth/login", json={
        "email": "simple_student@college.edu",
        "password": "Password123!"
    })
    assert login_res.status_code == 200
    assert login_res.json()["user"]["email"] == "simple_student@college.edu"


def test_invalid_or_forged_token_rejected(test_client):
    res = test_client.get("/api/auth/me", headers={"Authorization": "Bearer not-a-valid-jwt"})
    assert res.status_code == 401
