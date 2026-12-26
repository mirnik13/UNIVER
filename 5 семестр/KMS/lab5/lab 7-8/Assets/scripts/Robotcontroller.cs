using UnityEngine;

public class RobotController : MonoBehaviour
{
    public float speed = 5.0f;

    void Update()
    {
        
        if (Input.GetKey(KeyCode.U)) transform.Translate(0, 0, speed * Time.deltaTime); 
        if (Input.GetKey(KeyCode.J)) transform.Translate(0, 0, -speed * Time.deltaTime); 
        if (Input.GetKey(KeyCode.H)) transform.Translate(-speed * Time.deltaTime, 0, 0); 
        if (Input.GetKey(KeyCode.K)) transform.Translate(speed * Time.deltaTime, 0, 0); 
    }
}