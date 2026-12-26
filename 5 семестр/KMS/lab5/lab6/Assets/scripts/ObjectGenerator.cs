using UnityEngine;

public class ObjectGenerator : MonoBehaviour
{
    public GameObject cubePrefab; 
    public GameObject spherePrefab; 

    void Update()
    {
        
        if (Input.GetKeyDown(KeyCode.Q))
        {
            GenerateCube();
        }

        
        if (Input.GetKeyDown(KeyCode.Space))
        {
            GenerateSphere();
        }

        
        if (Input.GetKeyDown(KeyCode.W))
        {
            transform.Rotate(0, 0, 30f);
        }
    }

    void GenerateCube()
    {
        
       

        
        Vector3 spawnPosition = new Vector3(
           Random.Range(-4f, 4f),
            5f,
            Random.Range(-4f, 4f)
        );

        
        GameObject cube = GameObject.CreatePrimitive(PrimitiveType.Cube);
        cube.transform.position = spawnPosition;

        
        Rigidbody rb = cube.AddComponent<Rigidbody>();
        rb.mass = 1f; 
    }

    void GenerateSphere()
    {
        

      

        Vector3 spawnPosition = new Vector3(
           Random.Range(-4f, 4f),
            5f,
            Random.Range(-4f, 4f)
        );

       
        Instantiate(spherePrefab, spawnPosition, Quaternion.identity);//экземпляр объекта
    }


}