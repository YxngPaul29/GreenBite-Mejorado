
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC

from tests_automatizados.utilidades.autenticacion import iniciar_sesion_paciente


def test_CU01_CP01_actualizar_perfil(driver):
    wait = WebDriverWait(driver, 15)

    # Iniciar sesión
    iniciar_sesion_paciente(driver)

    # Entrar al perfil
    driver.get("http://localhost:5173/paciente/perfil")
    
    print("\n--- ERRORES DE CONSOLA DEL NAVEGADOR ---")

    for error in driver.get_log("browser"):
        print(error)
    
    print("URL actual:", driver.current_url)
    print("Título:", driver.title)
    print("Contenido:", driver.find_element(By.TAG_NAME, "body").text[:3000])

    driver.save_screenshot(
        "tests_automatizados/evidencias/error_perfil.png"
    )

    # Esperar a que carguen los campos
    campo_peso = wait.until(
        EC.visibility_of_element_located((By.NAME, "peso"))
    )
    campo_altura = driver.find_element(By.NAME, "altura")

    # Actualizar peso y altura
    campo_peso.clear()
    campo_peso.send_keys("70")

    campo_altura.clear()
    campo_altura.send_keys("175")

    # Verificar IMC y categoría
    tarjeta_imc = wait.until(
        EC.visibility_of_element_located(
            (By.XPATH, "//h3[contains(text(), 'Tu Índice de Masa Corporal')]/..")
        )
    )

    wait.until(
        lambda d: "22.9" in tarjeta_imc.text
    )

    assert "22.9" in tarjeta_imc.text
    assert "Normal" in tarjeta_imc.text

    # Guardar cambios
    driver.find_element(
        By.XPATH, "//button[@type='submit']"
    ).click()

    # Verificar notificación
    wait.until(
        EC.visibility_of_element_located(
            (By.XPATH, "//*[contains(text(), 'Perfil actualizado correctamente')]")
        )
    )
