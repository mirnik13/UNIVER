using System.Threading.Tasks;

namespace ResultsAuthenticate
{
    // Этот интерфейс будет определять контракт нашего сервиса
    public interface IAuthenticateService
    {
        // Возвращает true при успехе, false при неудаче
        Task<bool> SignInAsync(string login, string password);

        Task SignOutAsync();

        // Добавим сюда и регистрацию, чтобы контроллер был чище
        Task<Microsoft.AspNetCore.Identity.IdentityResult> RegisterAsync(string login, string password, string role);
    }
}