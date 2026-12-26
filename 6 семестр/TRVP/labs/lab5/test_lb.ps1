$url = "http://localhost:5000/lb"
$balancer = "Weighted" 

Write-Host "Запуск 200 запросов к $url" 


$results = foreach ($m in "GET","POST","PUT","DELETE") {
    1..50 | ForEach-Object { 
        try { 
            $resp = Invoke-RestMethod -Uri $url -Method $m
            $resp.Nick 
        } catch { 
            "Errors" 
        }
    }
}


$stats = $results | Group-Object | Select-Object @{N='Nick';E={$_.Name}}, Count


Write-Host "`nРезультаты балансировки ($balancer):" -ForegroundColor Yellow
$stats | Format-Table -AutoSize


$tableString = $stats | Out-String
$logEntry = @"

--- $(Get-Date -Format "dd.MM.yyyy HH:mm:ss") ---
Balancer: $balancer
$tableString
"@


