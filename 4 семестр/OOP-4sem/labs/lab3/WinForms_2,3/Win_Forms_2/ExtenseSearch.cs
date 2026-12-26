using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.Data;
using System.Drawing;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Windows.Forms;
using WinForms;

namespace Win_Forms
{
    public partial class ExtenseSearch : Form
    {
        public ExtenseSearch()
        {
            InitializeComponent();
            List<CheckBox> checkboxes = new List<CheckBox>()
            {
                twoCoresCheckBox, threeCoresCheckBox, fourCoresCheckBox,
                fiveCoresCheckBox, sixCoresCheckBox, sevenCoresCheckBox,
                amdCheckBox, intelCheckBox

            };

            foreach (var checkbox in checkboxes)
            {
                checkbox.Checked = true;
                checkbox.CheckedChanged += Checkbox_CheckedChanged;
            }

            cacheRadioBtn.CheckedChanged += cacheRadioBtn_CheckedChanged;
            frequencyRadioBtn.CheckedChanged += frequencyRadioBtn_CheckedChanged;

        }


        private void searchField_TextChanged(object sender, EventArgs e)
        {
            if (string.IsNullOrEmpty(searchField.Text))
            {
                searchResultBox.Items.Clear();
                return;
            }
            List<Processor> processors = Form1.amdProcessorList.Concat(Form1.intelProcessorList).ToList();
            List<CheckBox> modelCheckboxes = new List<CheckBox>()
            {
                twoCoresCheckBox, threeCoresCheckBox, fourCoresCheckBox,
                fiveCoresCheckBox, sixCoresCheckBox, sevenCoresCheckBox,
            };
            bool modelFlag = false;

            List<Processor> modelFiltredProcessors = new List<Processor>();
            foreach (var checkbox in modelCheckboxes)
            {
                foreach (var processor in processors)
                {
                    if (checkbox.Checked)
                    {
                        modelFlag = true;
                        if (processor.CountOfCores == Convert.ToInt32(checkbox.Tag))
                        {
                            modelFiltredProcessors.Add(processor);
                        }
                    }
                }
            }
            ProcessorSearch searcher = null;

            if (modelFlag)
            {
                bool manufacturerFlag = false;
                List<Processor> manufacturerFiltredProcessors = new List<Processor>();
                if (amdCheckBox.Checked || intelCheckBox.Checked)
                {
                    manufacturerFlag = true;
                    manufacturerFiltredProcessors = modelFiltredProcessors
                        .Where(processor =>
                            (amdCheckBox.Checked && processor.Manufacturer == "AMD") ||
                            (intelCheckBox.Checked && processor.Manufacturer == "Intel"))
                        .ToList();
                }
                if (manufacturerFlag)
                {
                    searcher = new ProcessorSearch(manufacturerFiltredProcessors);
                }
                else
                {
                    searcher = new ProcessorSearch(modelFiltredProcessors);
                }

            }
            else
            {
                bool manufacturerFlag = false;
                List<Processor> manufacturerFiltredProcessors = new List<Processor>();
                if (amdCheckBox.Checked || intelCheckBox.Checked)
                {
                    manufacturerFlag = true;
                    manufacturerFiltredProcessors = modelFiltredProcessors
                        .Where(processor =>
                            (amdCheckBox.Checked && processor.Manufacturer == "AMD") ||
                            (intelCheckBox.Checked && processor.Manufacturer == "Intel"))
                        .ToList();
                }

                if (manufacturerFlag)
                {
                    searcher = new ProcessorSearch(manufacturerFiltredProcessors);
                }
                else
                {
                    searcher = new ProcessorSearch(processors);
                }

            }
            List<Processor> searchResultList = searcher.Search(searchField.Text).ToList();
            searchResultBox.Items.Clear();
            if (cacheRadioBtn.Checked)
            {
                searchResultBox.Items.AddRange(searchResultList
                    .OrderByDescending(processor => processor.TotalSizeOfCache)
                    .ToArray());
            }
            else if (frequencyRadioBtn.Checked)
            {
                searchResultBox.Items.AddRange(searchResultList
                    .OrderByDescending(processor => processor.Frequency)
                    .ToArray());
            }
            else
            {
                searchResultBox.Items.AddRange(searchResultList.ToArray());
            }
        }

        private void Checkbox_CheckedChanged(object sender, EventArgs e)
        {
            searchResultBox.Items.Clear();
            string previousQuery = searchField.Text;
            searchField.Text = string.Empty;
            searchField.Text = previousQuery;
        }

        private void searchResultBox_SelectedIndexChanged(object sender, EventArgs e)
        {
            if (searchResultBox.SelectedIndex != -1)
            {
                Processor processor = (Processor)searchResultBox.SelectedItem;
                MessageBox.Show(processor.ToString(), $"Информация о процессоре {processor.Model}");
                searchResultBox.ClearSelected();
            }
        }

        private void frequencyRadioBtn_CheckedChanged(object sender, EventArgs e)
        {
            List<Processor> processors = Form1.amdProcessorList.Concat(Form1.intelProcessorList).ToList();

            if (frequencyRadioBtn.Checked)
            {
                searchResultBox.Items.Clear();
                searchResultBox.Items.AddRange(processors.OrderByDescending(processor => processor.Frequency).ToArray());
                
            }
        }

        private void cacheRadioBtn_CheckedChanged(object sender, EventArgs e)
        {
            List<Processor> processors = Form1.amdProcessorList.Concat(Form1.intelProcessorList).ToList();

            if (cacheRadioBtn.Checked)
            {
                searchResultBox.Items.Clear();
                searchResultBox.Items.AddRange(processors.OrderByDescending(processor => processor.TotalSizeOfCache).ToArray());

            }
        }
    }
}
