using UnityEditor.SceneManagement;
using UnityEngine;



public class Bomb : MonoBehaviour
{
    AudioSource boomBox;



    // Start is called once before the first execution of Update after the MonoBehaviour is created
    void Start()
    {

        boomBox = GetComponent<AudioSource>();//получает компонент AudioSource с того же игрового объекта

    }

    // Update is called once per frame
    void Update()
    {

        float objectheight = GetComponent<Renderer>().bounds.size.y / 2;//.bounds.size.y - получает высоту bounding box объекта в мировых координатах

        if (gameObject.transform.position.y <= objectheight)
        {
            gameObject.GetComponent<Rigidbody>().useGravity = false;
            gameObject.GetComponent<Collider>().enabled = false;
            gameObject.GetComponent<MeshRenderer>().enabled = false;
            boomBox.PlayOneShot(gameObject.GetComponent<AudioSource>().clip);//получает аудиоклип из компонента AudioSource



            Destroy(gameObject, boomBox.clip.length);//Объект будет уничтожен после того, как звук взрыва полностью проиграется
        }
    }
}
