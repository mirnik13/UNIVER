using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.ComponentModel.DataAnnotations;
using System.Data;
using System.Drawing;
using System.Linq;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Threading.Tasks;
using System.Windows.Forms;
using Win_Forms;
using static Win_Forms.StateManager;

namespace WinForms
{
    public partial class Form1 : Form
    {
        private int[] allowedValues = { 256, 512, 1024, 2048, 4096, 8192, 16384 };
        private int previousValue;
        private System.Windows.Forms.Timer timer = new System.Windows.Forms.Timer();
        private bool disableEvent = false;
        private OrderManager orderManager = new OrderManager();
        private StateManager stateManager = new StateManager();
        private string lastAction = string.Empty;

        public static IEnumerable<Processor> amdProcessorList = Processor.ProcessorGenerator.GenerateAMDProcessors(10);
        public static IEnumerable<Processor> intelProcessorList = Processor.ProcessorGenerator.GenerateIntelProcessors(10);
        public static IEnumerable<VideoCard> intelVideoCards = VideoCardGenerator.GenerateIntelVideoCards(10);
        public static IEnumerable<VideoCard> amdVideoCards = VideoCardGenerator.GenerateAMDVideoCards(10);
        public static IEnumerable<VideoCard> nvidiaVideoCards = VideoCardGenerator.GenerateNvidiaVideoCards(10);

        public Form1()
        {
            InitializeComponent();
            nameTextBox.KeyPress += nameTextBox_KeyPress;
            KeyPreview = true;
            KeyUp += Form1_KeyUp;
            DDRradioButton.Checked = true;
            HDDradioButton.Checked = true;

            computerType.SelectedItem = computerType.Items[0];

            radioButtonAmd.CheckedChanged += radioButtonAmd_Checked;
            radioButtonAmd.Checked = true;
            radioButtonIntel.CheckedChanged += radioButtonIntel_Checked;


            videoManufacturer.SelectedIndexChanged += videoManufacturer_SelectedIndexChanged;
            videoManufacturer.SelectedItem = videoManufacturer.Items[0];
            videocardName.ItemCheck += videocardName_ItemChecked;

            selectedCPU.ItemCheck += selectedCPU_ItemCheck;


            hardDiskSize.ValueChanged += hardDiskSize_ValueChanged;
            hardDiskSize.Minimum = allowedValues[0];
            hardDiskSize.Maximum = allowedValues[allowedValues.Length - 1];
            hardDiskSize.Value = allowedValues[0];
            previousValue = Convert.ToInt32(hardDiskSize.Value);


            RAMTracker.Minimum = 4;
            RAMTracker.Maximum = 32;
            RAMTracker.Value = RAMTracker.Minimum;
            RAMTracker.ValueChanged += RAMTracker_ValueChanged;
            RAMTracker.TickStyle = TickStyle.Both;
            RAMTracker.TickFrequency = 4;
            timer.Start();
            timer.Tick += Timer_Tick;
            timer.Interval = 1000;


            // State events

            computerType.SelectedIndexChanged += SaveState;
            radioButtonAmd.CheckedChanged += SaveState;
            selectedCPU.ItemCheck += SaveState;
            videoManufacturer.SelectedIndexChanged += SaveState;
            videocardName.ItemCheck += SaveState;
            DDRradioButton.CheckedChanged += SaveState;
            RAMTracker.ValueChanged += SaveState;
            HDDradioButton.CheckedChanged += SaveState;
            discreteCheckBox.CheckedChanged += SaveState;
            nameTextBox.TextChanged += SaveState;
            phoneTextBox.TextChanged += SaveState;

            // Save start state

            stateManager.SaveState(this);
            undoToolBarBtn.Enabled = stateManager.undoStack.Count > 1;
            redoToolBarBtn.Enabled = false;


        }


        public void Timer_Tick(object sender, EventArgs e)
        {
            currentTimeLabel.Text = "Время:" + DateTime.Now.ToString("HH:mm:ss");
            currentDateLabel.Text = "Дата: " + DateTime.Now.ToString("dd.MM.yyyy");

            countOfOrdersLabel.Text = "Количество заявок: " + orderManager.LoadOrdersFromFile("orders.json").Count.ToString();
            lastActionLabel.Text = "Последнее действие: " + lastAction;
        }
        private void Form1_KeyUp(object sender, KeyEventArgs e)
        {
            switch(e.KeyCode)
            {
                case Keys.M:
                    {
                        toolBarGroupBox.Visible = !toolBarGroupBox.Visible;
                        if(toolBarGroupBox.Visible == false)
                        {
                           formGroupBox.Location = new Point(formGroupBox.Location.X, formGroupBox.Location.Y - toolBarGroupBox.Size.Height);
                        }
                        else
                        {
                            formGroupBox.Location = new Point(formGroupBox.Location.X, formGroupBox.Location.Y + toolBarGroupBox.Size.Height);

                        }
                        break;
                    }
                case Keys.Add:
                    {
                        сохранитьToolStripMenuItem.PerformClick();
                        
                        break;
                    }
            }
        }

        private bool OrderValidate(Order order)
        {
            var results = new List<ValidationResult>();

            bool isValid = Validator.TryValidateObject(order, new ValidationContext(order), results);

            string errorMessage = string.Empty;

            if (!Regex.Match(order.Phone, @"^\+375\d{9}$").Success)
            {
                errorMessage += "Номер не соответствует формату +375*********\n";
                isValid = false;
            }

            if (!isValid)
            {
                foreach (var result in results)
                {
                    errorMessage += result.ErrorMessage + "\n";
                }
                MessageBox.Show(errorMessage, "Ошибка валидации", MessageBoxButtons.OK, MessageBoxIcon.Error);
            }

            return isValid;
        }







        private void RAMTracker_ValueChanged(object sender, EventArgs e)
        {
            if (RAMTracker.Value % 2 != 0)
            {
                RAMTracker.Value = RAMTracker.Value + 1;
            }
            RamLabel.Text = RAMTracker.Value.ToString() + " ГБ";
        }

        private void hardDiskSize_ValueChanged(object sender, EventArgs e)
        {
            if (disableEvent)
                return;

            int currentValue = Convert.ToInt32(hardDiskSize.Value);
            const int MAX = 16384;
            const int MIN = 256;

            int degree = Convert.ToInt32(Math.Log((double)previousValue, 2));

            if (currentValue > previousValue)
            {
                int value = Convert.ToInt32(Math.Pow(2, degree + 1));
                if (value >= MAX)
                {
                    hardDiskSize.Value = Convert.ToDecimal(MAX);
                    previousValue = Convert.ToInt32(hardDiskSize.Value);
                    return;
                }
                hardDiskSize.Value = Convert.ToDecimal(value);
            }
            else
            {
                int value = Convert.ToInt32(Math.Pow(2, degree - 1));
                if (value <= MIN)
                {
                    hardDiskSize.Value = Convert.ToDecimal(MIN);
                    previousValue = Convert.ToInt32(hardDiskSize.Value);
                    return;
                }
                hardDiskSize.Value = Convert.ToDecimal(value);
            }
            previousValue = Convert.ToInt32(hardDiskSize.Value);
        }

        private void selectedCPU_ItemCheck(object sender, ItemCheckEventArgs e)
        {
            if (e.NewValue == CheckState.Checked)
            {
                for (int i = 0; i < selectedCPU.Items.Count; i++)
                {
                    if (i != e.Index)
                    {
                        selectedCPU.SetItemChecked(i, false);
                    }
                }
            }
        }

        private void radioButtonAmd_Checked(object sender, EventArgs e)
        {
            if (radioButtonAmd.Checked)
            {
                selectedCPU.Items.Clear();
                selectedCPU.Items.AddRange(amdProcessorList.ToArray());
            }
            else return;

        }

        private void radioButtonIntel_Checked(object sender, EventArgs e)
        {
            if (radioButtonIntel.Checked)
            {
                selectedCPU.Items.Clear();
                selectedCPU.Items.AddRange(intelProcessorList.ToArray());
            }
            else return;
        }

        private void videoManufacturer_SelectedIndexChanged(object sender, EventArgs e)
        {
            videocardName.Items.Clear();
            switch (videoManufacturer.SelectedIndex)
            {
                case 0:
                    {
                        videocardName.Items.AddRange(nvidiaVideoCards.ToArray());
                        break;
                    }
                case 1:
                    {
                        videocardName.Items.AddRange(amdVideoCards.ToArray());
                        break;
                    }
                case 2:
                    {
                        videocardName.Items.AddRange(intelVideoCards.ToArray());
                        break;
                    }
            }
        }

        private void videocardName_ItemChecked(object sender, ItemCheckEventArgs e)
        {
            if (e.NewValue == CheckState.Checked)
            {
                for (int i = 0; i < videocardName.Items.Count; i++)
                {
                    if (i != e.Index)
                    {
                        videocardName.SetItemChecked(i, false);
                    }
                }
            }
        }

        private void поискToolStripMenuItem_Click(object sender, EventArgs e)
        {
            ExtenseSearch extenseSearchForm = new ExtenseSearch();
            extenseSearchForm.Show();
            List<Processor> processors = amdProcessorList.Concat(intelProcessorList).ToList();
            extenseSearchForm.searchResultBox.Items.AddRange(processors.ToArray());
            lastAction = "Поиск";
        }

        private void сортировкаToolStripMenuItem_Click(object sender, EventArgs e)
        {
            ExtenseSearch extenseSearchForm = new ExtenseSearch();
            extenseSearchForm.Show();
            extenseSearchForm.orderGroupBox.BackColor = Color.AliceBlue;
            List<Processor> processors = amdProcessorList.Concat(intelProcessorList).ToList();
            extenseSearchForm.searchResultBox.Items.AddRange(processors.ToArray());
            lastAction = "Сортировка";

        }

        private void сохранитьToolStripMenuItem_Click(object sender, EventArgs e)
        {
            string selectedComputerType = computerType.Text;
            string processor = selectedCPU.SelectedIndex == -1 ? null : selectedCPU.SelectedItem.ToString();
            string videocard = videocardName.SelectedIndex == -1 ? null : videocardName.SelectedItem.ToString();
            string RAMType = string.Empty;
            if (DDRradioButton.Checked == true)
            {
                RAMType = "DDR";
            }
            else if (SDRAMradioButton.Checked == true)
            {
                RAMType = "SDRAM";
            }
            else
            {
                RAMType = "LPDDR";
            }

            int RAMSize = RAMTracker.Value;

            string hardDiskType = string.Empty;

            if (HDDradioButton.Checked == true)
            {
                hardDiskType = "HDD";
            }
            else if (SSDradioButton.Checked == true)
            {
                hardDiskType = "SSD";
            }
            else
            {
                hardDiskType = "SSHDD";
            }

            int hardDiskSize = RAMTracker.Value;

            bool isHasDiscrete = false;

            if (discreteCheckBox.Checked == true)
            {
                isHasDiscrete = true;
            }


            string name = string.IsNullOrEmpty(nameTextBox.Text) ? string.Empty : nameTextBox.Text;
            string phone = string.IsNullOrEmpty(phoneTextBox.Text) ? string.Empty : phoneTextBox.Text;


            Order order = new Order(selectedComputerType, processor, videocard, RAMType, RAMSize, hardDiskType, hardDiskSize, isHasDiscrete, name, phone);
            if (OrderValidate(order))
            {

                orderManager.AddOrder(order);

                orderManager.SaveOrdersToFile("orders.json");
            }

            lastAction = "Сохранение заявки";
        }

        private void оПрограммеToolStripMenuItem_Click(object sender, EventArgs e)
        {
            MessageBox.Show("Конфигуратор вычислительной техники\nРазработчик: Гуща Анна Юрьевна\nВерсия: 1.0.0", "О программе");
            lastAction = "О программе";
        }

        private void сохраненныеЗаявкиToolStripMenuItem_Click(object sender, EventArgs e)
        {
            OrdersList ordersForm = new OrdersList();
            ordersForm.Show();
            lastAction = "Просмотр сохраненных заявок";
        }

        private void горячиеКлавишиToolStripMenuItem_Click(object sender, EventArgs e)
        {
            MessageBox.Show(" ~ - показать/скрыть меню;\n" +
                "Enter - сохранить заявку;");
            lastAction = "Горячие клавиши";
        }

        private void searchToolBarBtn_Click(object sender, EventArgs e)
        {
            поискToolStripMenuItem.PerformClick();
            lastAction = "Поиск";
        }

        private void sortToolBarBtn_Click(object sender, EventArgs e)
        {
            сортировкаToolStripMenuItem.PerformClick();
            lastAction = "Сортировка";
        }

        private void ClearToolBarBtn_Click(object sender, EventArgs e)
        {
            computerType.SelectedIndex = -1;
            radioButtonAmd.Checked = false;
            radioButtonIntel.Checked = false;
            selectedCPU.Items.Clear();
            videocardName.Items.Clear();
            RAMTracker.Value = RAMTracker.Minimum;
            DDRradioButton.Checked = false;
            SDRAMradioButton.Checked = false;
            HDDradioButton.Checked = false;
            SSDradioButton.Checked = false;
            hardDiskSize.Value = allowedValues[0];
            discreteCheckBox.Checked = false;
            nameTextBox.Text = string.Empty;
            phoneTextBox.Text = string.Empty;

            lastAction = "Очистка формы";
             
        }

        private void orderDeleteToolBarBtn_Click(object sender, EventArgs e)
        {
            try
            {
                orderManager.Clear("orders.json");
                MessageBox.Show("Список ваших заявок очищен!" , "Успешно");
                lastAction = "Удаление заявок";
            }
            catch (Exception ex)
            {
                MessageBox.Show(ex.Message);
            }
        }

        private void SaveState(object sender, EventArgs e)
        {
            stateManager.SaveState(this);
            undoToolBarBtn.Enabled = true;
        }

        private void undoToolBarBtn_Click(object sender, EventArgs e)
        {
            if (stateManager.undoStack.Count > 1)
            {
                FormState prevState = stateManager.undoStack.Pop();
                stateManager.ApplyState(this, stateManager.undoStack.Peek());
                stateManager.redoStack.Push(prevState);

                undoToolBarBtn.Enabled = stateManager.undoStack.Count > 1;
                redoToolBarBtn.Enabled = true;
            }

        }

        private void redoToolBarBtn_Click(object sender, EventArgs e)
        {
            if (stateManager.redoStack.Count > 0)
            {
                FormState nextState = stateManager.redoStack.Pop();
                stateManager.ApplyState(this, nextState);
                stateManager.undoStack.Push(nextState);

                redoToolBarBtn.Enabled = stateManager.redoStack.Count > 0;
                undoToolBarBtn.Enabled = true;
            }
        }

        private void hardDiskSize_ValueChanged_1(object sender, EventArgs e)
        {

        }
        private void nameTextBox_KeyPress(object sender, KeyPressEventArgs e)
        {
            TextBox textBox = sender as TextBox;
            int selectionStart = textBox.SelectionStart;
            string text = textBox.Text;

            // Разрешаем только буквы, дефис и клавиши управления (Backspace, Delete и т.п.)
            if (!char.IsControl(e.KeyChar) && !char.IsLetter(e.KeyChar) && e.KeyChar != '-')
            {
                e.Handled = true;
                return;
            }

            // Блокируем дефис в начале
            if (e.KeyChar == '-' && selectionStart == 0)
            {
                e.Handled = true;
                return;
            }

            // Блокируем двойной дефис
            if (e.KeyChar == '-' &&
                selectionStart > 0 &&
                text.Length > 0 &&
                text[selectionStart - 1] == '-')
            {
                e.Handled = true;
                return;
            }

            // Блокируем дефис в конце, если курсор в конце текста
            if (e.KeyChar == '-' && selectionStart == text.Length)
            {
                // Но только если последний символ уже дефис
                if (text.EndsWith("-"))
                {
                    e.Handled = true;
                    return;
                }
            }
        }
    }
}
