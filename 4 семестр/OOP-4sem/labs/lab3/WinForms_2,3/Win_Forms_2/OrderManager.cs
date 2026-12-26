using System;
using System.Collections.Generic;
using System.IO;
using System.Windows.Forms;
using Newtonsoft.Json;
using WinForms;

public class OrderManager
{
    private List<Order> orders;

    public OrderManager()
    {
        orders = new List<Order>();
    }

    public void AddOrder(Order order)
    {
        orders.Add(order);
    }

    public void SaveOrdersToFile(string fileName)
    {
        try
        {
            List<Order> existingOrders = LoadOrdersFromFile(fileName);
            existingOrders.AddRange(orders);

            string json = JsonConvert.SerializeObject(existingOrders, Formatting.Indented);
            File.WriteAllText(fileName, json);
            MessageBox.Show("Заявка успешно создана");

        }
        catch (Exception ex)
        {
            MessageBox.Show(ex.Message);
        }
    }

    public List<Order> LoadOrdersFromFile(string fileName)
    {
        try
        {
            if (File.Exists(fileName))
            {
                string json = File.ReadAllText(fileName);
                List<Order> loadedOrders = JsonConvert.DeserializeObject<List<Order>>(json);
                return loadedOrders;
            }
            else
            {
                return new List<Order>();
            }
        }
        catch (Exception ex)
        {
            MessageBox.Show(ex.Message);
            return new List<Order>();
        }
    }

    public void Clear(string fileName)
    {
        try
        {
            
            File.WriteAllText(fileName, "[]");
        }
        catch (Exception ex)
        {
            MessageBox.Show(ex.Message);
        }
    }
}
