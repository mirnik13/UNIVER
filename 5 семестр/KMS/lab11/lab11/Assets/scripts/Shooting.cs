using UnityEngine;

public class Shooting : MonoBehaviour
{
    public GameObject core;

    
    private move moveScript;

    void Start()
    {

 //////////////////////
        if (moveScript == null)
        {
            moveScript = GetComponentInParent<move>();
        }
    }

    void Update()
    {
        if (Input.GetKeyDown(KeyCode.Mouse0))
        {
            Vector3 forwardofstvol = transform.position + transform.TransformDirection(Vector3.forward * 4.5f);

            // 1. Создаем снаряд и сохраняем его в переменную newcore
            GameObject newcore = Instantiate(core, forwardofstvol, transform.rotation);

            // --- НОВАЯ ЧАСТЬ: ПЕРЕДАЧА СКОРОСТИ ---
            // Проверяем, есть ли на снаряде скрипт полета (Flying)
            if (newcore.GetComponent<Flying>())
            {
                // Если мы нашли скрипт move (где лежат настройки слайдера)
                if (moveScript != null)
                {
                    // Передаем скорость от слайдера в пулю
                    newcore.GetComponent<Flying>().coreSpeed = moveScript.currentCoreSpeed;
                }
                else
                {
                    // Если скрипт move не найден, ставим скорость по умолчанию
                    newcore.GetComponent<Flying>().coreSpeed = 20f;
                }
            }
            // ---------------------------------------

            // Проверка на наличие аудио, чтобы не было ошибок
            if (GetComponent<AudioSource>())
                GetComponent<AudioSource>().PlayOneShot(GetComponent<AudioSource>().clip);
        }
    }
}