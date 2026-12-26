using UnityEngine;

public class move : MonoBehaviour
{

    public GameObject bomb;

    public float spawnHeight = 20f; 
    public float areaSize = 10f; 

  

    Transform Bashnya;			
    Transform Stvol; 			
    int TankMoveSpeed = 20;
    float RotateSpeed = 0.5f; 	

    AudioSource source_tank;
    bool isPlaying = false;


    void Start()
    {
        source_tank = GetComponent<AudioSource>();

        areaSize = gameObject.GetComponent<Renderer>().bounds.size.z;

        Bashnya = gameObject.transform.Find("Bashnya");
        Stvol = Bashnya.transform.Find("Stvol");
    }



    // Update is called once per frame
    void Update()
    {

      




        float speed = TankMoveSpeed * Time.deltaTime;


        float z = Input.GetAxis("Vertical");         
        transform.Translate(0, 0, z * speed);                       

        float x = Input.GetAxis("Horizontal");      
        transform.Rotate(0f, x * RotateSpeed, 0f);                

        float h = Input.GetAxis("Mouse X");
        Bashnya.Rotate(0f, h, 0f);      

        float v = Input.GetAxis("Mouse Y");
        
        Stvol.transform.Rotate(-v, 0, 0);



        if ((x != 0 || z != 0) && !isPlaying)//Включает звук когда танк движется (x или z не равны 0) и звук не играет
        {
            isPlaying = true;
            source_tank.Play();
        }
        if ((x == 0 && z == 0) && isPlaying)
        {
            isPlaying = false;
            source_tank.Stop();
        }




        if (Input.GetKeyDown(KeyCode.Space))
        {

            SpawnBombs(1);

        }



    }


    void SpawnBombs(int count)
    {

        Vector3 center = transform.position + transform.forward * 10f;

        for (int i = 0; i < count; i++)
        {

            float offsetX = Random.Range(-areaSize, areaSize);//Случайное смещение по X и Z в пределах области спавна
            float offsetZ = Random.Range(-areaSize, areaSize);

            Vector3 spawnPos = new Vector3(center.x + offsetX, spawnHeight, center.z + offsetZ);


            Instantiate(bomb, spawnPos, Quaternion.identity);
        }
    }



}
