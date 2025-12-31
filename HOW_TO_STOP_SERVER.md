# How to Stop the Server

## Method 1: Stop in Terminal (If server is visible)

If you can see the terminal where the server is running:

1. Click on the terminal window where `npm start` is running
2. Press `Ctrl + C`
3. The server will stop immediately

## Method 2: Stop Background Process (Using PowerShell)

If the server is running in the background:

**Option A: Find and Kill by Process Name**
```powershell
# Find the Node.js process
Get-Process -Name node -ErrorAction SilentlyContinue | Stop-Process -Force
```

**Option B: Kill Process on Port 3000**
```powershell
# Find process using port 3000 and kill it
$process = Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess
if ($process) {
    Stop-Process -Id $process -Force
    Write-Host "Server stopped!"
} else {
    Write-Host "No server found on port 3000"
}
```

## Method 3: Using Task Manager

1. Press `Ctrl + Shift + Esc` to open Task Manager
2. Go to "Details" tab
3. Find `node.exe` process
4. Right-click → "End Task"

## Verify Server is Stopped

After stopping, try accessing `http://localhost:3000` in your browser. If the page doesn't load, the server is stopped.

## Restart the Server

After stopping, you can start it again anytime with:
```bash
npm start
```



