using UnityEngine;

public class player : MonoBehaviour
{
    private float x, z, xr;

    
  
    public float speed = 5.0f;
    public Texture[] texturs;
    public Texture texture;
    public GameObject Cube1;

    
    void Start()
    {

    }

    
    void Update()
    {
        
        if (Input.GetKey(KeyCode.W)) transform.Translate(0, 0, speed * Time.deltaTime); 
        if (Input.GetKey(KeyCode.S)) transform.Translate(0, 0, -speed * Time.deltaTime); 
        if (Input.GetKey(KeyCode.A)) transform.Translate(-speed * Time.deltaTime, 0, 0); 
        if (Input.GetKey(KeyCode.D)) transform.Translate(speed * Time.deltaTime, 0, 0); 

        if (Input.GetKeyDown(KeyCode.T))
        {
            Cube1.gameObject.GetComponent<Renderer>().material.mainTexture = texture;
        }
    }

    void OnCollisionEnter(Collision col)
    {
        //col.gameObject.GetComponent<Renderer>().material.color = new Color(Random.value, Random.value, Random.value);
        col.gameObject.GetComponent<Renderer>().material.mainTexture = texturs[Random.Range(0, texturs.Length)];
    }
}