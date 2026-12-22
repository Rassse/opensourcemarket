import pytest
import requests
import os
import uuid

# Here Rasmus learnt about fixtures and requests in python
# https://docs.pytest.org/en/stable/explanation/fixtures.html
# https://www.w3schools.com/python/ref_requests_post.asp

url = os.getenv("API_BASE_URL", "http://localhost:8080/api/v1")


# test connection

@pytest.fixture
def connect():
    with request.Session() as session


def test_list_requests(client):
    response = client.get(f"{url}/delivery-requests", timeout=5)
    assert response.status_code == 200

def test_post_request(client):
    response = client.post(f"{url}/delivery-requests", json= {}, timeout=5)
    assert response.status_code == 401




