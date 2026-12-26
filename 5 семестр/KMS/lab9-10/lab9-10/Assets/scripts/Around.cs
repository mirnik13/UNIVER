using UnityEngine;

public class Around : MonoBehaviour
{

    public GameObject wall;




    private void OnTriggerStay(Collider other)
    {
        if (other.name == "Korpus")
        {
            wall.transform.Rotate(0, 10, 0);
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
