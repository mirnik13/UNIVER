using UnityEngine;

public class ScriptScale : MonoBehaviour
{
    public float ScaleSpeedX = 0.5f;
    public float ScaleSpeedY = 0.5f;
    public float ScaleSpeedZ = 0.5f;


    // Update is called once per frame
    void Update()
    {
        Vector3 s = transform.localScale;
        s.x += ScaleSpeedX * Time.deltaTime;
        s.y += ScaleSpeedY * Time.deltaTime;
        s.z += ScaleSpeedZ * Time.deltaTime;
        transform.localScale = s;// это свойство в Unity, которое представляет масштаб объекта в локальном пространстве относительно его родителя
    }
}
