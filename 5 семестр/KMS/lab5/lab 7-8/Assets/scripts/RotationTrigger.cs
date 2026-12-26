using UnityEngine;

public class RotationTrigger : MonoBehaviour
{
    
    public Transform spotLight;
    public float rotationSpeed = 50f;

    void OnTriggerStay(Collider other)
    {
        
        if (other.name == "player")
        {
            
            if (spotLight != null)
            {
                spotLight.Rotate(Vector3.up, rotationSpeed * Time.deltaTime);
            }
        }
    }
}
