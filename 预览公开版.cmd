@echo off
setlocal DisableDelayedExpansion
chcp 65001 >nul
pushd "%~dp0" || goto fail
set "NODE=node.exe"
where.exe node.exe >nul 2>&1
if errorlevel 1 set "NODE=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe"
"%NODE%" --version >nul 2>&1
if errorlevel 1 (
  echo 请先安装 Node.js 18 或更高版本，然后重新运行。
  popd
  goto fail
)
"%NODE%" "tools\publish.cjs" --preview
if errorlevel 1 (
  popd
  goto fail
)
start "" "%CD%\公开网页\index.html"
popd
exit /b 0

:fail
echo 操作没有完成，请查看上方信息。
pause
exit /b 1
