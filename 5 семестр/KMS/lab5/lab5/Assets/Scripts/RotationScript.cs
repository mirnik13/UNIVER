using UnityEngine;

public class RotationScript : MonoBehaviour
{
    public float angularspeedY = 90f;

    // Update is called once per frame
    void Update()
    {
        transform.Rotate(0f, angularspeedY  * Time.deltaTime,0f,Space.Self);
        
    }
}
