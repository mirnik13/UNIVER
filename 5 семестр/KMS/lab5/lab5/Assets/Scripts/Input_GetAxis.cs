using UnityEngine;

public class Move_Key : MonoBehaviour
{
    public float moveSpeed = 5f; 

    void Update()
    {
        
        Vector3 movement = Vector3.zero;//структура для хранения 3 d координат

        if (Input.GetKey(KeyCode.A)) movement.x -= 1f;
        if (Input.GetKey(KeyCode.D)) movement.x += 1f;
        if (Input.GetKey(KeyCode.W)) movement.y += 1f;
        if (Input.GetKey(KeyCode.S)) movement.y -= 1f;
        if (Input.GetKey(KeyCode.Q)) movement.z += 1f;
        if (Input.GetKey(KeyCode.E)) movement.z -= 1f;

        
        if (movement != Vector3.zero)
        {
            movement = movement.normalized * moveSpeed * Time.deltaTime;
            transform.Translate(movement);//перемещение
        }
    }
}