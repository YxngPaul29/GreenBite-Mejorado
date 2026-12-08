
from selenium import webdriver
from selenium.webdriver.edge.options import Options

options = Options()
options.binary_location = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"

driver = webdriver.Edge(options=options)

driver.get("http://localhost:5173")

print("Título de la página:", driver.title)

input("Presiona ENTER para cerrar el navegador...")

driver.quit()
