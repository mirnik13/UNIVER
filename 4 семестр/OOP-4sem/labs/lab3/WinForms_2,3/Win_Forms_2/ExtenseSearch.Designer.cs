namespace Win_Forms
{
    partial class ExtenseSearch
    {
        /// <summary>
        /// Required designer variable.
        /// </summary>
        private System.ComponentModel.IContainer components = null;

        /// <summary>
        /// Clean up any resources being used.
        /// </summary>
        /// <param name="disposing">true if managed resources should be disposed; otherwise, false.</param>
        protected override void Dispose(bool disposing)
        {
            if (disposing && (components != null))
            {
                components.Dispose();
            }
            base.Dispose(disposing);
        }

        #region Windows Form Designer generated code

        /// <summary>
        /// Required method for Designer support - do not modify
        /// the contents of this method with the code editor.
        /// </summary>
        private void InitializeComponent()
        {
            this.groupBox5 = new System.Windows.Forms.GroupBox();
            this.searchResultBox = new System.Windows.Forms.ListBox();
            this.searchField = new System.Windows.Forms.TextBox();
            this.coresGroupBox = new System.Windows.Forms.GroupBox();
            this.sevenCoresCheckBox = new System.Windows.Forms.CheckBox();
            this.sixCoresCheckBox = new System.Windows.Forms.CheckBox();
            this.fiveCoresCheckBox = new System.Windows.Forms.CheckBox();
            this.fourCoresCheckBox = new System.Windows.Forms.CheckBox();
            this.threeCoresCheckBox = new System.Windows.Forms.CheckBox();
            this.twoCoresCheckBox = new System.Windows.Forms.CheckBox();
            this.manufacturerGroupBox = new System.Windows.Forms.GroupBox();
            this.intelCheckBox = new System.Windows.Forms.CheckBox();
            this.amdCheckBox = new System.Windows.Forms.CheckBox();
            this.orderGroupBox = new System.Windows.Forms.GroupBox();
            this.cacheRadioBtn = new System.Windows.Forms.RadioButton();
            this.frequencyRadioBtn = new System.Windows.Forms.RadioButton();
            this.label1 = new System.Windows.Forms.Label();
            this.groupBox5.SuspendLayout();
            this.coresGroupBox.SuspendLayout();
            this.manufacturerGroupBox.SuspendLayout();
            this.orderGroupBox.SuspendLayout();
            this.SuspendLayout();
            // 
            // groupBox5
            // 
            this.groupBox5.Controls.Add(this.searchResultBox);
            this.groupBox5.Controls.Add(this.searchField);
            this.groupBox5.Font = new System.Drawing.Font("Verdana", 15.32F, System.Drawing.FontStyle.Bold);
            this.groupBox5.Location = new System.Drawing.Point(12, 12);
            this.groupBox5.Name = "groupBox5";
            this.groupBox5.Size = new System.Drawing.Size(539, 396);
            this.groupBox5.TabIndex = 40;
            this.groupBox5.TabStop = false;
            this.groupBox5.Text = "Поиск";
            // 
            // searchResultBox
            // 
            this.searchResultBox.Font = new System.Drawing.Font("Verdana", 9.75F, System.Drawing.FontStyle.Bold, System.Drawing.GraphicsUnit.Point, ((byte)(204)));
            this.searchResultBox.FormattingEnabled = true;
            this.searchResultBox.ItemHeight = 16;
            this.searchResultBox.Location = new System.Drawing.Point(33, 73);
            this.searchResultBox.Name = "searchResultBox";
            this.searchResultBox.Size = new System.Drawing.Size(488, 100);
            this.searchResultBox.TabIndex = 1;
            this.searchResultBox.SelectedIndexChanged += new System.EventHandler(this.searchResultBox_SelectedIndexChanged);
            // 
            // searchField
            // 
            this.searchField.Font = new System.Drawing.Font("Verdana", 9.75F, System.Drawing.FontStyle.Bold, System.Drawing.GraphicsUnit.Point, ((byte)(204)));
            this.searchField.Location = new System.Drawing.Point(33, 53);
            this.searchField.Name = "searchField";
            this.searchField.Size = new System.Drawing.Size(488, 23);
            this.searchField.TabIndex = 0;
            this.searchField.TextChanged += new System.EventHandler(this.searchField_TextChanged);
            // 
            // coresGroupBox
            // 
            this.coresGroupBox.Controls.Add(this.sevenCoresCheckBox);
            this.coresGroupBox.Controls.Add(this.sixCoresCheckBox);
            this.coresGroupBox.Controls.Add(this.fiveCoresCheckBox);
            this.coresGroupBox.Controls.Add(this.fourCoresCheckBox);
            this.coresGroupBox.Controls.Add(this.threeCoresCheckBox);
            this.coresGroupBox.Controls.Add(this.twoCoresCheckBox);
            this.coresGroupBox.Location = new System.Drawing.Point(557, 49);
            this.coresGroupBox.Name = "coresGroupBox";
            this.coresGroupBox.Size = new System.Drawing.Size(231, 122);
            this.coresGroupBox.TabIndex = 41;
            this.coresGroupBox.TabStop = false;
            // 
            // sevenCoresCheckBox
            // 
            this.sevenCoresCheckBox.AutoSize = true;
            this.sevenCoresCheckBox.Location = new System.Drawing.Point(123, 59);
            this.sevenCoresCheckBox.Name = "sevenCoresCheckBox";
            this.sevenCoresCheckBox.Size = new System.Drawing.Size(34, 17);
            this.sevenCoresCheckBox.TabIndex = 47;
            this.sevenCoresCheckBox.Tag = "7";
            this.sevenCoresCheckBox.Text = "i7";
            this.sevenCoresCheckBox.UseVisualStyleBackColor = true;
            // 
            // sixCoresCheckBox
            // 
            this.sixCoresCheckBox.AutoSize = true;
            this.sixCoresCheckBox.Location = new System.Drawing.Point(123, 35);
            this.sixCoresCheckBox.Name = "sixCoresCheckBox";
            this.sixCoresCheckBox.Size = new System.Drawing.Size(34, 17);
            this.sixCoresCheckBox.TabIndex = 46;
            this.sixCoresCheckBox.Tag = "6";
            this.sixCoresCheckBox.Text = "i6";
            this.sixCoresCheckBox.UseVisualStyleBackColor = true;
            // 
            // fiveCoresCheckBox
            // 
            this.fiveCoresCheckBox.AutoSize = true;
            this.fiveCoresCheckBox.Location = new System.Drawing.Point(6, 104);
            this.fiveCoresCheckBox.Name = "fiveCoresCheckBox";
            this.fiveCoresCheckBox.Size = new System.Drawing.Size(34, 17);
            this.fiveCoresCheckBox.TabIndex = 45;
            this.fiveCoresCheckBox.Tag = "5";
            this.fiveCoresCheckBox.Text = "i5";
            this.fiveCoresCheckBox.UseVisualStyleBackColor = true;
            // 
            // fourCoresCheckBox
            // 
            this.fourCoresCheckBox.AutoSize = true;
            this.fourCoresCheckBox.Location = new System.Drawing.Point(6, 81);
            this.fourCoresCheckBox.Name = "fourCoresCheckBox";
            this.fourCoresCheckBox.Size = new System.Drawing.Size(34, 17);
            this.fourCoresCheckBox.TabIndex = 44;
            this.fourCoresCheckBox.Tag = "4";
            this.fourCoresCheckBox.Text = "i4";
            this.fourCoresCheckBox.UseVisualStyleBackColor = true;
            // 
            // threeCoresCheckBox
            // 
            this.threeCoresCheckBox.AutoSize = true;
            this.threeCoresCheckBox.Location = new System.Drawing.Point(6, 58);
            this.threeCoresCheckBox.Name = "threeCoresCheckBox";
            this.threeCoresCheckBox.Size = new System.Drawing.Size(34, 17);
            this.threeCoresCheckBox.TabIndex = 43;
            this.threeCoresCheckBox.Tag = "3";
            this.threeCoresCheckBox.Text = "i3";
            this.threeCoresCheckBox.UseVisualStyleBackColor = true;
            // 
            // twoCoresCheckBox
            // 
            this.twoCoresCheckBox.AutoSize = true;
            this.twoCoresCheckBox.Location = new System.Drawing.Point(6, 35);
            this.twoCoresCheckBox.Name = "twoCoresCheckBox";
            this.twoCoresCheckBox.Size = new System.Drawing.Size(34, 17);
            this.twoCoresCheckBox.TabIndex = 42;
            this.twoCoresCheckBox.Tag = "2";
            this.twoCoresCheckBox.Text = "i2";
            this.twoCoresCheckBox.UseVisualStyleBackColor = true;
            // 
            // manufacturerGroupBox
            // 
            this.manufacturerGroupBox.Controls.Add(this.intelCheckBox);
            this.manufacturerGroupBox.Controls.Add(this.amdCheckBox);
            this.manufacturerGroupBox.Location = new System.Drawing.Point(557, 177);
            this.manufacturerGroupBox.Name = "manufacturerGroupBox";
            this.manufacturerGroupBox.Size = new System.Drawing.Size(231, 55);
            this.manufacturerGroupBox.TabIndex = 48;
            this.manufacturerGroupBox.TabStop = false;
            // 
            // intelCheckBox
            // 
            this.intelCheckBox.AutoSize = true;
            this.intelCheckBox.Location = new System.Drawing.Point(123, 19);
            this.intelCheckBox.Name = "intelCheckBox";
            this.intelCheckBox.Size = new System.Drawing.Size(46, 17);
            this.intelCheckBox.TabIndex = 1;
            this.intelCheckBox.Text = "Intel";
            this.intelCheckBox.UseVisualStyleBackColor = true;
            // 
            // amdCheckBox
            // 
            this.amdCheckBox.AutoSize = true;
            this.amdCheckBox.Location = new System.Drawing.Point(15, 19);
            this.amdCheckBox.Name = "amdCheckBox";
            this.amdCheckBox.Size = new System.Drawing.Size(50, 17);
            this.amdCheckBox.TabIndex = 0;
            this.amdCheckBox.Text = "AMD";
            this.amdCheckBox.UseVisualStyleBackColor = true;
            // 
            // orderGroupBox
            // 
            this.orderGroupBox.BackColor = System.Drawing.SystemColors.Control;
            this.orderGroupBox.BackgroundImageLayout = System.Windows.Forms.ImageLayout.None;
            this.orderGroupBox.Controls.Add(this.cacheRadioBtn);
            this.orderGroupBox.Controls.Add(this.frequencyRadioBtn);
            this.orderGroupBox.Location = new System.Drawing.Point(557, 248);
            this.orderGroupBox.Name = "orderGroupBox";
            this.orderGroupBox.Size = new System.Drawing.Size(230, 65);
            this.orderGroupBox.TabIndex = 49;
            this.orderGroupBox.TabStop = false;
            this.orderGroupBox.Text = "Сортировка";
            // 
            // cacheRadioBtn
            // 
            this.cacheRadioBtn.AutoSize = true;
            this.cacheRadioBtn.Location = new System.Drawing.Point(107, 20);
            this.cacheRadioBtn.Name = "cacheRadioBtn";
            this.cacheRadioBtn.Size = new System.Drawing.Size(114, 17);
            this.cacheRadioBtn.TabIndex = 1;
            this.cacheRadioBtn.TabStop = true;
            this.cacheRadioBtn.Text = "По размеру кеша";
            this.cacheRadioBtn.UseVisualStyleBackColor = true;
            this.cacheRadioBtn.CheckedChanged += new System.EventHandler(this.cacheRadioBtn_CheckedChanged);
            // 
            // frequencyRadioBtn
            // 
            this.frequencyRadioBtn.AutoSize = true;
            this.frequencyRadioBtn.Location = new System.Drawing.Point(14, 20);
            this.frequencyRadioBtn.Name = "frequencyRadioBtn";
            this.frequencyRadioBtn.Size = new System.Drawing.Size(81, 17);
            this.frequencyRadioBtn.TabIndex = 0;
            this.frequencyRadioBtn.TabStop = true;
            this.frequencyRadioBtn.Text = "По частоте";
            this.frequencyRadioBtn.UseVisualStyleBackColor = true;
            this.frequencyRadioBtn.CheckedChanged += new System.EventHandler(this.frequencyRadioBtn_CheckedChanged);
            // 
            // label1
            // 
            this.label1.AutoSize = true;
            this.label1.Font = new System.Drawing.Font("Microsoft Sans Serif", 12F, System.Drawing.FontStyle.Bold, System.Drawing.GraphicsUnit.Point, ((byte)(204)));
            this.label1.Location = new System.Drawing.Point(560, 33);
            this.label1.Name = "label1";
            this.label1.Size = new System.Drawing.Size(218, 20);
            this.label1.TabIndex = 48;
            this.label1.Text = "Расширенные настройки";
            // 
            // ExtenseSearch
            // 
            this.AutoScaleDimensions = new System.Drawing.SizeF(6F, 13F);
            this.AutoScaleMode = System.Windows.Forms.AutoScaleMode.Font;
            this.ClientSize = new System.Drawing.Size(800, 450);
            this.Controls.Add(this.label1);
            this.Controls.Add(this.orderGroupBox);
            this.Controls.Add(this.manufacturerGroupBox);
            this.Controls.Add(this.coresGroupBox);
            this.Controls.Add(this.groupBox5);
            this.Name = "ExtenseSearch";
            this.Text = "ExtenseSearch";
            this.groupBox5.ResumeLayout(false);
            this.groupBox5.PerformLayout();
            this.coresGroupBox.ResumeLayout(false);
            this.coresGroupBox.PerformLayout();
            this.manufacturerGroupBox.ResumeLayout(false);
            this.manufacturerGroupBox.PerformLayout();
            this.orderGroupBox.ResumeLayout(false);
            this.orderGroupBox.PerformLayout();
            this.ResumeLayout(false);
            this.PerformLayout();

        }

        #endregion

        private System.Windows.Forms.GroupBox groupBox5;
        public System.Windows.Forms.ListBox searchResultBox;
        private System.Windows.Forms.TextBox searchField;
        private System.Windows.Forms.GroupBox coresGroupBox;
        private System.Windows.Forms.CheckBox sevenCoresCheckBox;
        private System.Windows.Forms.CheckBox sixCoresCheckBox;
        private System.Windows.Forms.CheckBox fiveCoresCheckBox;
        private System.Windows.Forms.CheckBox fourCoresCheckBox;
        private System.Windows.Forms.CheckBox threeCoresCheckBox;
        private System.Windows.Forms.CheckBox twoCoresCheckBox;
        private System.Windows.Forms.GroupBox manufacturerGroupBox;
        private System.Windows.Forms.CheckBox intelCheckBox;
        private System.Windows.Forms.CheckBox amdCheckBox;
        public System.Windows.Forms.GroupBox orderGroupBox;
        private System.Windows.Forms.RadioButton cacheRadioBtn;
        private System.Windows.Forms.RadioButton frequencyRadioBtn;
        private System.Windows.Forms.Label label1;
    }
}