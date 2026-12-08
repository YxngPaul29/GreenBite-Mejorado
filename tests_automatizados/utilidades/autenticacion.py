
import os
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait, Select
from selenium.webdriver.support import expected_conditions as EC


def iniciar_sesion_paciente(driver):
    email = os.getenv("GREENBITE_TEST_EMAIL")
    password = os.getenv("GREENBITE_TEST_PASSWORD")

    if not email or not password:
        raise ValueError("Faltan las credenciales de prueba en el archivo .env")

    wait = WebDriverWait(driver, 15)
    driver.get("http://localhost:5173/login")

    campo_email = wait.until(
        EC.visibility_of_element_located((By.NAME, "email"))
    )
    campo_email.send_keys(email)

    campo_password = driver.find_element(By.NAME, "password")
    campo_password.send_keys(password)

    tipo = Select(driver.find_element(By.NAME, "tipo"))
    tipo.select_by_value("paciente")

    driver.find_element(
        By.XPATH, "//button[@type='submit']"
    ).click()

    wait.until(EC.url_to_be("http://localhost:5173/paciente"))
