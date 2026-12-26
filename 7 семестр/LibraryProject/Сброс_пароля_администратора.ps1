$ErrorActionPreference = 'Stop'

$resetPassword = @'
const bcrypt = require('bcrypt');
const db = require('./db');
const { validatePasswordStrength } = require('./utils/userValidation');

async function reset() {
    let input = '';
    process.stdin.setEncoding('ascii');
    for await (const chunk of process.stdin) input += chunk;
    const bytes = Buffer.from(input.trim(), 'base64');
    const password = bytes.toString('utf8');
    bytes.fill(0);

    const validationError = validatePasswordStrength(password);
    if (validationError) throw new Error(validationError);

    const updated = await db.users.updateMany({
        where: { EMAIL: 'admin@admin.com', ACCESS_LEVEL: 'ADMIN' },
        data: { pass: await bcrypt.hash(password, 10) },
    });
    if (updated.count !== 1) throw new Error('Аккаунт admin@admin.com с ролью ADMIN не найден.');
    console.log('Пароль admin@admin.com обновлён. Теперь можно войти с новым паролем.');
}

reset().catch((error) => {
    console.error(error.code ? 'Не удалось обновить пароль в базе.' : error.message);
    process.exitCode = 1;
}).finally(() => db.$disconnect());
'@

$password = Read-Host 'Новый пароль для admin@admin.com' -AsSecureString
$confirmation = Read-Host 'Повтори новый пароль' -AsSecureString
$passwordPtr = [IntPtr]::Zero
$confirmationPtr = [IntPtr]::Zero
$passwordBytes = $null

try {
    $passwordPtr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($password)
    $confirmationPtr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($confirmation)
    $plain = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($passwordPtr)
    $repeated = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($confirmationPtr)
    if (-not [string]::Equals($plain, $repeated, [StringComparison]::Ordinal)) {
        throw 'Пароли не совпадают. Запусти скрипт ещё раз.'
    }
    $passwordBytes = [Text.Encoding]::UTF8.GetBytes($plain)
    $plain = $null
    $repeated = $null

    Push-Location -LiteralPath $PSScriptRoot
    try {
        [Convert]::ToBase64String($passwordBytes) | docker compose exec -T server node -e $resetPassword
        if ($LASTEXITCODE -ne 0) { throw 'Сброс не выполнен. Проверь сообщение выше.' }
    } finally {
        Pop-Location
    }
} finally {
    if ($null -ne $passwordBytes) { [Array]::Clear($passwordBytes, 0, $passwordBytes.Length) }
    if ($passwordPtr -ne [IntPtr]::Zero) { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($passwordPtr) }
    if ($confirmationPtr -ne [IntPtr]::Zero) { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($confirmationPtr) }
    $password.Dispose()
    $confirmation.Dispose()
}
