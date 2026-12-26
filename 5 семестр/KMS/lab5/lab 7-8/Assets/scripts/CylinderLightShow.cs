using UnityEngine;

public class CylinderLightShow : MonoBehaviour
{
    public Light[] lights; 
    public Transform cylinder;
    public float rotationSpeed = 20f;
    public float intensitySpeed = 2f;
    public float maxIntensity = 10f;

    private bool playerIsInTrigger = false;

    void OnTriggerEnter(Collider other)
    {
        if (other.name == "player")
        {
            playerIsInTrigger = true;
        }
    }

    void OnTriggerStay(Collider other)
    {
        if (other.name == "player")
        {
            
            if (cylinder != null)
            {
                cylinder.Rotate(Vector3.up, rotationSpeed * Time.deltaTime);
            }

            
            foreach (Light light in lights)
            {
                light.intensity = Mathf.PingPong(Time.time * intensitySpeed, maxIntensity);
               
            }
        }
    }

    void OnTriggerExit(Collider other)
    {
        if (other.name == "player")
        {
            playerIsInTrigger = false;
            
            foreach (Light light in lights)
            {
                light.intensity = 0;
            }
        }
    }
}