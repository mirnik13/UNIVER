using UnityEngine;

public class CubeGenerator : MonoBehaviour
{
    void Update()
    {
        
        if (Input.GetKeyDown(KeyCode.Q))
        {

            
            GenerateCube();
        }

        
        if (Input.GetKeyDown(KeyCode.W))
        {
            transform.Rotate(0, 0, 25f);
        }
    }

    void GenerateCube()
    {
        
        Vector3 spawnPos = new Vector3(
            Random.Range(-4f, 4f),
            5f,
            Random.Range(-4f, 4f)
        );

        GameObject cube = GameObject.CreatePrimitive(PrimitiveType.Cube);
        cube.transform.position = spawnPos;

        
        Rigidbody rb = cube.AddComponent<Rigidbody>();
        rb.mass = 2f;
    }
}