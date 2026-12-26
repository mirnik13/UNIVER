using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.Data;
using System.Drawing;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Windows.Forms;

namespace WinForms
{
    public partial class OrdersList : Form
    {
        public OrdersList()
        {
            InitializeComponent();

            OrderManager orderManager = new OrderManager();
            List<Order> orders = orderManager.LoadOrdersFromFile("orders.json");
            ordersListBox.Items.Clear();
            ordersListBox.Items.AddRange(orders.ToArray());
            ordersListBox.SelectedIndexChanged += OrdersListBox_SelectedIndexChanged;
            clearButton.Click += ClearButton_click;
            
        }


        private void OrdersListBox_SelectedIndexChanged(object sender, EventArgs e)
        {
            if(ordersListBox.Items.Count == 0)
            {
                return;
            }
            if(ordersListBox.SelectedIndex != -1)
            {
                MessageBox.Show(ordersListBox.SelectedItem.ToString(),"Информация о заказе");
                ordersListBox.SelectedIndex = -1;
            }
        }

        private void ClearButton_click(object sender, EventArgs e)
        {
            try
            {
                OrderManager orderManager = new OrderManager();
                orderManager.Clear("orders.json");
                ordersListBox.Items.Clear();
            }
            catch(Exception ex)
            {
                MessageBox.Show(ex.Message);
            }
        }

    }
}
