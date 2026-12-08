from dotenv import load_dotenv
import pytest
from selenium import webdriver
from selenium.webdriver.edge.options import Options

load_dotenv()

@pytest.fixture
def driver():
    options = Options()
    options.binary_location = (
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
    )
    options.set_capability("goog:loggingPrefs", {"browser": "ALL"})

    browser = webdriver.Edge(options=options)
    browser.maximize_window()
    browser.get("http://localhost:5173")

    yield browser

    browser.quit()
