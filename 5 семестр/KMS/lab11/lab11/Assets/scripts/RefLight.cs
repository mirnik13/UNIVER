using UnityEngine;

public class RefLight : MonoBehaviour
{

    public Light[] redLights;


    public int lightIntensity = 500;

    private void OnTriggerEnter(Collider other)
    {

        if (other.name == "Korpus")
        {
            foreach (Light light in redLights)
            {
                light.intensity = lightIntensity;
            }

        }
    }


    private void OnTriggerExit(Collider other)
    {
        if (other.name == "Korpus")
        {
            foreach (Light light in redLights)
            {
                light.intensity = 0;
            }
        }
    }



    // Start is called once before the first execution of Update after the MonoBehaviour is created
    void Start()
    {

    }

    // Update is called once per frame
    void Update()
    {

    }
}
