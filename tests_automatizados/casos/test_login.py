from tests_automatizados.utilidades.autenticacion import iniciar_sesion_paciente


def test_iniciar_sesion_paciente(driver):
    iniciar_sesion_paciente(driver)

    assert driver.current_url == "http://localhost:5173/paciente"