@echo off
setlocal
cd /d "%~dp0"

echo Iniciando Siempre juntos...
where py >nul 2>nul
if not errorlevel 1 goto use_py
where python >nul 2>nul
if not errorlevel 1 goto use_python

echo.
echo No se encontro Python 3.
echo Instala Python desde https://www.python.org/downloads/ y vuelve a ejecutar este archivo.
echo Durante la instalacion activa la opcion "Add Python to PATH".
pause
exit /b 1

:use_py
start "Servidor Siempre juntos" /D "%~dp0" cmd /k "py -3 start-server.py"
goto done

:use_python
start "Servidor Siempre juntos" /D "%~dp0" cmd /k "python start-server.py"

:done
endlocal
