
def test_greenbite_abre_correctamente(driver):
    assert driver.title == "GreenBite | Nutrición Inteligente"
    assert driver.current_url == "http://localhost:5173/"
