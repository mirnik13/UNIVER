using UnityEngine;

public class move : MonoBehaviour
{

    public GameObject bomb;
    public float spawnHeight = 20f;
    public float areaSize = 10f;

   
    //gui
    public float TankMoveSpeed = 20f;
    public float currentCoreSpeed = 20f; // Эту переменную меняет слайдер, а Shooting читает


    public float RotateSpeed = 2.0f;

    private Transform Bashnya;
    private Transform Stvol;
    private AudioSource source_tank;
    private bool isPlaying = false;
    private bool showPanel = true; // Скрывать/показывать меню

    void Start()
    {
        source_tank = GetComponent<AudioSource>();
        if (GetComponent<Renderer>())
            areaSize = GetComponent<Renderer>().bounds.size.z;

        Bashnya = transform.Find("Bashnya");
        if (Bashnya != null) Stvol = Bashnya.transform.Find("Stvol");
    }

    void Update()
    {
        
        float speed = TankMoveSpeed * Time.deltaTime;
        float z = Input.GetAxis("Vertical");
        transform.Translate(0, 0, z * speed);

        float x = Input.GetAxis("Horizontal");
        transform.Rotate(0f, x * RotateSpeed, 0f);

        
        if (Bashnya != null)
        {
            float h = Input.GetAxis("Mouse X");
            Bashnya.Rotate(0f, h, 0f);
            if (Stvol != null)
            {
                float v = Input.GetAxis("Mouse Y");
                Stvol.transform.Rotate(-v, 0, 0);
            }
        }


        if ((x != 0 || z != 0) && !isPlaying)
        {
            isPlaying = true;
            if (source_tank) source_tank.Play();
        }
        else if ((x == 0 && z == 0) && isPlaying)
        {
            isPlaying = false;
            if (source_tank) source_tank.Stop();
        }

        
        if (Input.GetKeyDown(KeyCode.Space)) SpawnBombs(1);
    }

    void SpawnBombs(int count)
    {
        Vector3 center = transform.position + transform.forward * 10f;
        for (int i = 0; i < count; i++)
        {
            float offsetX = Random.Range(-areaSize, areaSize);
            float offsetZ = Random.Range(-areaSize, areaSize);
            Vector3 spawnPos = new Vector3(center.x + offsetX, spawnHeight, center.z + offsetZ);
            Instantiate(bomb, spawnPos, Quaternion.identity);
        }
    }

    
    void OnGUI()
    {
        string btnText = showPanel ? "Скрыть" : "Показать";
        if (GUI.Button(new Rect(10, 10, 100, 30), btnText)) showPanel = !showPanel;

        if (showPanel)
        {
            GUI.Box(new Rect(10, 50, 250, 150), "Настройки Танка");

           
            GUI.Label(new Rect(20, 80, 230, 20), "Скорость танка: " + TankMoveSpeed.ToString("F1"));

            
            TankMoveSpeed = GUI.HorizontalSlider(new Rect(20, 100, 200, 20), TankMoveSpeed, 0.0f, 50.0f);

            
            GUI.Label(new Rect(20, 130, 230, 20), "Скорость снаряда: " + currentCoreSpeed.ToString("F1"));
            currentCoreSpeed = GUI.HorizontalSlider(new Rect(20, 150, 200, 20), currentCoreSpeed, 5.0f, 100.0f);
        }
    }
}

