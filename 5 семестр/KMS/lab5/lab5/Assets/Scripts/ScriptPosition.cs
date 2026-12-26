using UnityEngine;

public class NewMonoBehaviourScript : MonoBehaviour
{


    public float speedX = 5f;
    public float speedY = 0.5f;
    public float speedZ = -1f;
    

    // Update is called once per frame
    void Update()
    {
        transform.position += new Vector3(//это свойство в Unity, которое представляет позицию объекта в мировом пространстве
           speedX = Time.deltaTime,
           speedY = Time.deltaTime,
           speedZ = Time.deltaTime);
    }
}
