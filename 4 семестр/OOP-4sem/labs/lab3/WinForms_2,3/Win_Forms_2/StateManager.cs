using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Windows.Forms;
using System.Windows.Forms.VisualStyles;
using WinForms;

namespace Win_Forms
{
    public class StateManager
    {
        public Stack<FormState> undoStack;
        public Stack<FormState> redoStack;

        public StateManager()
        {
            undoStack = new Stack<FormState>();
            redoStack = new Stack<FormState>();
        }

        public struct FormState
        {
            public string ComputerType;
            public bool IsRadioButtonAmdChecked;
            public bool IsRadioButtonIntelChecked;
            public bool[] SelectedCPUItem;
            public string VideoManufacturer;
            public bool IsDiscreteCheckBoxChecked;
            public bool[] SelectedVideoCards;
            public bool IsDDRChecked;
            public bool IsSDRAMChecked;
            public int RAMTrackerValue;
            public bool IsHDDChecked;
            public bool IsSSDChecked;
            public int HardDiskSizeValue;
            public string NameTextBoxText;
            public string PhoneTextBoxText;
        }

        private FormState GetCurrentState(Form1 form)
        {
            return new FormState
            {
                ComputerType = form.computerType.Text,
                IsRadioButtonAmdChecked = form.radioButtonAmd.Checked,
                IsRadioButtonIntelChecked = form.radioButtonIntel.Checked,
                SelectedCPUItem = form.selectedCPU.CheckedItems.Cast<object>().Select(item => form.selectedCPU.Items.IndexOf(item)).Select(index => form.selectedCPU.GetItemChecked(index)).ToArray(),
                VideoManufacturer = form.videoManufacturer.SelectedItem?.ToString(),
                IsDiscreteCheckBoxChecked = form.discreteCheckBox.Checked,
                SelectedVideoCards = form.videocardName.CheckedItems.Cast<object>().Select(item => form.videocardName.Items.IndexOf(item)).Select(index => form.videocardName.GetItemChecked(index)).ToArray(),
                IsDDRChecked = form.DDRradioButton.Checked,
                IsSDRAMChecked = form.SDRAMradioButton.Checked,
                RAMTrackerValue = form.RAMTracker.Value,
                IsHDDChecked = form.HDDradioButton.Checked,
                IsSSDChecked = form.SSDradioButton.Checked,
                HardDiskSizeValue = (int)form.hardDiskSize.Value,
                NameTextBoxText = form.nameTextBox.Text,
                PhoneTextBoxText = form.phoneTextBox.Text
            };
        }

        public void SaveState(Form1 form)
        {
            FormState currentState = GetCurrentState(form);

            if (undoStack.Count > 0 && currentState.Equals(undoStack.Peek()))
            {
                return;
            }

            undoStack.Push(currentState);
            redoStack.Clear();
        }

        public void ApplyState(Form1 form, FormState state)
        {
            form.computerType.Text = state.ComputerType;
            form.radioButtonAmd.Checked = state.IsRadioButtonAmdChecked;
            form.radioButtonIntel.Checked = state.IsRadioButtonIntelChecked;
            form.videoManufacturer.SelectedItem = state.VideoManufacturer;
            form.discreteCheckBox.Checked = state.IsDiscreteCheckBoxChecked;
            form.DDRradioButton.Checked = state.IsDDRChecked;
            form.SDRAMradioButton.Checked = state.IsSDRAMChecked;
            form.RAMTracker.Value = state.RAMTrackerValue;
            form.HDDradioButton.Checked = state.IsHDDChecked;
            form.SSDradioButton.Checked = state.IsSSDChecked;
            form.hardDiskSize.Value = state.HardDiskSizeValue;
            form.nameTextBox.Text = state.NameTextBoxText;
            form.phoneTextBox.Text = state.PhoneTextBoxText;


            form.selectedCPU.ClearSelected();
            form.videocardName.ClearSelected();
            for(int i = 0; i < form.selectedCPU.Items.Count;i++)
            {
                   form.selectedCPU.SetItemChecked(i, false);
            }
            for(int i = 0; i < form.videocardName.Items.Count;i++)
            {
                   form.videocardName.SetItemChecked(i, false);
            }
            for (int i = 0; i < state.SelectedVideoCards.Length; i++)
            {
                form.videocardName.SetItemChecked(i, state.SelectedVideoCards[i]);
            }
            for (int i = 0; i < state.SelectedCPUItem.Length; i++)
            {
                form.selectedCPU.SetItemChecked(i, state.SelectedCPUItem[i]);
            }
        }

    }
}
