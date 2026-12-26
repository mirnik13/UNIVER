using UnityEngine;

public class Const_Moving : MonoBehaviour
{

    public float movespeed = 5f;
    public float rotationspeed = 100f;

    private float verticalangle = 0f;
    

    // Update is called once per frame
    void Update()
    {
        float x = Input.GetAxis("Horizontal");
        float z = Input.GetAxis("Vertical");

        transform.Translate(x * movespeed * Time.deltaTime, 0, z * movespeed * Time.deltaTime);//translate-перемещение объекта на заданный вектор в локальном протсранстве

        float mx = Input.GetAxis("Mouse X");
        float my = Input.GetAxis("Mouse Y"); ;

        verticalangle=mx * rotationspeed * Time.deltaTime; ;
        verticalangle = Mathf.Clamp(verticalangle, 0f, 90f);

        transform.rotation = Quaternion.Euler(verticalangle, transform.eulerAngles.y + my * rotationspeed * Time.deltaTime, 0f);
    }
}
