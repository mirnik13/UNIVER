namespace WinForms
{
    partial class Form1
    {
        /// <summary>
        /// Обязательная переменная конструктора.
        /// </summary>
        private System.ComponentModel.IContainer components = null;

        /// <summary>
        /// Освободить все используемые ресурсы.
        /// </summary>
        /// <param name="disposing">истинно, если управляемый ресурс должен быть удален; иначе ложно.</param>
        protected override void Dispose(bool disposing)
        {
            if (disposing && (components != null))
            {
                components.Dispose();
            }
            base.Dispose(disposing);
        }

        #region Код, автоматически созданный конструктором форм Windows

        /// <summary>
        /// Требуемый метод для поддержки конструктора — не изменяйте 
        /// содержимое этого метода с помощью редактора кода.
        /// </summary>
        private void InitializeComponent()
        {
            this.computerType = new System.Windows.Forms.ComboBox();
            this.label2 = new System.Windows.Forms.Label();
            this.label3 = new System.Windows.Forms.Label();
            this.radioButtonAmd = new System.Windows.Forms.RadioButton();
            this.radioButtonIntel = new System.Windows.Forms.RadioButton();
            this.selectedCPU = new System.Windows.Forms.CheckedListBox();
            this.label4 = new System.Windows.Forms.Label();
            this.label5 = new System.Windows.Forms.Label();
            this.videoManufacturer = new System.Windows.Forms.ListBox();
            this.discreteCheckBox = new System.Windows.Forms.CheckBox();
            this.RAMTracker = new System.Windows.Forms.TrackBar();
            this.label6 = new System.Windows.Forms.Label();
            this.DDRradioButton = new System.Windows.Forms.RadioButton();
            this.SDRAMradioButton = new System.Windows.Forms.RadioButton();
            this.label7 = new System.Windows.Forms.Label();
            this.label8 = new System.Windows.Forms.Label();
            this.videocardName = new System.Windows.Forms.CheckedListBox();
            this.label9 = new System.Windows.Forms.Label();
            this.SSDradioButton = new System.Windows.Forms.RadioButton();
            this.HDDradioButton = new System.Windows.Forms.RadioButton();
            this.hardDiskSize = new System.Windows.Forms.NumericUpDown();
            this.label10 = new System.Windows.Forms.Label();
            this.label11 = new System.Windows.Forms.Label();
            this.groupBox1 = new System.Windows.Forms.GroupBox();
            this.groupBox2 = new System.Windows.Forms.GroupBox();
            this.groupBox3 = new System.Windows.Forms.GroupBox();
            this.RamLabel = new System.Windows.Forms.Label();
            this.formGroupBox = new System.Windows.Forms.GroupBox();
            this.currentTimeLabel = new System.Windows.Forms.Label();
            this.lastActionLabel = new System.Windows.Forms.Label();
            this.countOfOrdersLabel = new System.Windows.Forms.Label();
            this.currentDateLabel = new System.Windows.Forms.Label();
            this.phoneTextBox = new System.Windows.Forms.TextBox();
            this.nameTextBox = new System.Windows.Forms.TextBox();
            this.label14 = new System.Windows.Forms.Label();
            this.label13 = new System.Windows.Forms.Label();
            this.menuStrip1 = new System.Windows.Forms.MenuStrip();
            this.поискToolStripMenuItem = new System.Windows.Forms.ToolStripMenuItem();
            this.сортировкаToolStripMenuItem = new System.Windows.Forms.ToolStripMenuItem();
            this.сохранитьToolStripMenuItem = new System.Windows.Forms.ToolStripMenuItem();
            this.сохраненныеЗаявкиToolStripMenuItem = new System.Windows.Forms.ToolStripMenuItem();
            this.оПрограммеToolStripMenuItem = new System.Windows.Forms.ToolStripMenuItem();
            this.toolBarGroupBox = new System.Windows.Forms.GroupBox();
            this.redoToolBarBtn = new System.Windows.Forms.Button();
            this.undoToolBarBtn = new System.Windows.Forms.Button();
            this.orderDeleteToolBarBtn = new System.Windows.Forms.Button();
            this.ClearToolBarBtn = new System.Windows.Forms.Button();
            this.sortToolBarBtn = new System.Windows.Forms.Button();
            this.searchToolBarBtn = new System.Windows.Forms.Button();
            ((System.ComponentModel.ISupportInitialize)(this.RAMTracker)).BeginInit();
            ((System.ComponentModel.ISupportInitialize)(this.hardDiskSize)).BeginInit();
            this.groupBox1.SuspendLayout();
            this.groupBox2.SuspendLayout();
            this.groupBox3.SuspendLayout();
            this.formGroupBox.SuspendLayout();
            this.menuStrip1.SuspendLayout();
            this.toolBarGroupBox.SuspendLayout();
            this.SuspendLayout();
            // 
            // computerType
            // 
            this.computerType.DropDownStyle = System.Windows.Forms.ComboBoxStyle.DropDownList;
            this.computerType.FormattingEnabled = true;
            this.computerType.Items.AddRange(new object[] {
            "Рабочая станция",
            "Сервер",
            "Ноутбук"});
            this.computerType.Location = new System.Drawing.Point(291, 66);
            this.computerType.Margin = new System.Windows.Forms.Padding(4);
            this.computerType.Name = "computerType";
            this.computerType.Size = new System.Drawing.Size(275, 24);
            this.computerType.TabIndex = 1;
            // 
            // label2
            // 
            this.label2.AutoSize = true;
            this.label2.Font = new System.Drawing.Font("Verdana", 8F, System.Drawing.FontStyle.Bold);
            this.label2.Location = new System.Drawing.Point(8, 66);
            this.label2.Margin = new System.Windows.Forms.Padding(4, 0, 4, 0);
            this.label2.Name = "label2";
            this.label2.Size = new System.Drawing.Size(141, 17);
            this.label2.TabIndex = 3;
            this.label2.Text = "Тип компьютера";
            // 
            // label3
            // 
            this.label3.AutoSize = true;
            this.label3.Font = new System.Drawing.Font("Verdana", 8F, System.Drawing.FontStyle.Bold);
            this.label3.Location = new System.Drawing.Point(8, 122);
            this.label3.Margin = new System.Windows.Forms.Padding(4, 0, 4, 0);
            this.label3.Name = "label3";
            this.label3.Size = new System.Drawing.Size(233, 17);
            this.label3.TabIndex = 4;
            this.label3.Text = "Производитель процессора";
            // 
            // radioButtonAmd
            // 
            this.radioButtonAmd.AutoSize = true;
            this.radioButtonAmd.Location = new System.Drawing.Point(53, 17);
            this.radioButtonAmd.Margin = new System.Windows.Forms.Padding(4);
            this.radioButtonAmd.Name = "radioButtonAmd";
            this.radioButtonAmd.Size = new System.Drawing.Size(58, 20);
            this.radioButtonAmd.TabIndex = 2;
            this.radioButtonAmd.TabStop = true;
            this.radioButtonAmd.Text = "AMD";
            this.radioButtonAmd.UseVisualStyleBackColor = true;
            // 
            // radioButtonIntel
            // 
            this.radioButtonIntel.AutoSize = true;
            this.radioButtonIntel.Location = new System.Drawing.Point(148, 17);
            this.radioButtonIntel.Margin = new System.Windows.Forms.Padding(4);
            this.radioButtonIntel.Name = "radioButtonIntel";
            this.radioButtonIntel.Size = new System.Drawing.Size(52, 20);
            this.radioButtonIntel.TabIndex = 3;
            this.radioButtonIntel.TabStop = true;
            this.radioButtonIntel.Text = "Intel";
            this.radioButtonIntel.UseVisualStyleBackColor = true;
            // 
            // selectedCPU
            // 
            this.selectedCPU.FormattingEnabled = true;
            this.selectedCPU.Location = new System.Drawing.Point(291, 172);
            this.selectedCPU.Margin = new System.Windows.Forms.Padding(4);
            this.selectedCPU.Name = "selectedCPU";
            this.selectedCPU.Size = new System.Drawing.Size(275, 72);
            this.selectedCPU.TabIndex = 4;
            // 
            // label4
            // 
            this.label4.AutoSize = true;
            this.label4.Font = new System.Drawing.Font("Verdana", 8F, System.Drawing.FontStyle.Bold);
            this.label4.Location = new System.Drawing.Point(8, 172);
            this.label4.Margin = new System.Windows.Forms.Padding(4, 0, 4, 0);
            this.label4.Name = "label4";
            this.label4.Size = new System.Drawing.Size(180, 34);
            this.label4.TabIndex = 8;
            this.label4.Text = "Выберите процессор\r\n из списка";
            // 
            // label5
            // 
            this.label5.AutoSize = true;
            this.label5.Font = new System.Drawing.Font("Verdana", 8F, System.Drawing.FontStyle.Bold);
            this.label5.Location = new System.Drawing.Point(8, 272);
            this.label5.Margin = new System.Windows.Forms.Padding(4, 0, 4, 0);
            this.label5.Name = "label5";
            this.label5.Size = new System.Drawing.Size(215, 34);
            this.label5.TabIndex = 9;
            this.label5.Text = "Выберите производителя\r\nвидеокарты";
            // 
            // videoManufacturer
            // 
            this.videoManufacturer.FormattingEnabled = true;
            this.videoManufacturer.ItemHeight = 16;
            this.videoManufacturer.Items.AddRange(new object[] {
            "Nvidia",
            "AMD",
            "Intel"});
            this.videoManufacturer.Location = new System.Drawing.Point(291, 272);
            this.videoManufacturer.Margin = new System.Windows.Forms.Padding(4);
            this.videoManufacturer.Name = "videoManufacturer";
            this.videoManufacturer.Size = new System.Drawing.Size(159, 52);
            this.videoManufacturer.TabIndex = 5;
            // 
            // discreteCheckBox
            // 
            this.discreteCheckBox.AutoSize = true;
            this.discreteCheckBox.Location = new System.Drawing.Point(460, 283);
            this.discreteCheckBox.Margin = new System.Windows.Forms.Padding(4);
            this.discreteCheckBox.Name = "discreteCheckBox";
            this.discreteCheckBox.Size = new System.Drawing.Size(106, 20);
            this.discreteCheckBox.TabIndex = 6;
            this.discreteCheckBox.Text = "Дискретная";
            this.discreteCheckBox.UseVisualStyleBackColor = true;
            // 
            // RAMTracker
            // 
            this.RAMTracker.Cursor = System.Windows.Forms.Cursors.WaitCursor;
            this.RAMTracker.Location = new System.Drawing.Point(289, 507);
            this.RAMTracker.Margin = new System.Windows.Forms.Padding(4);
            this.RAMTracker.Maximum = 5;
            this.RAMTracker.Name = "RAMTracker";
            this.RAMTracker.Size = new System.Drawing.Size(211, 56);
            this.RAMTracker.SmallChange = 2;
            this.RAMTracker.TabIndex = 11;
            this.RAMTracker.UseWaitCursor = true;
            this.RAMTracker.Value = 2;
            // 
            // label6
            // 
            this.label6.AutoSize = true;
            this.label6.Font = new System.Drawing.Font("Verdana", 8F, System.Drawing.FontStyle.Bold);
            this.label6.Location = new System.Drawing.Point(8, 454);
            this.label6.Margin = new System.Windows.Forms.Padding(4, 0, 4, 0);
            this.label6.Name = "label6";
            this.label6.Size = new System.Drawing.Size(74, 17);
            this.label6.TabIndex = 13;
            this.label6.Text = "Тип ОЗУ";
            // 
            // DDRradioButton
            // 
            this.DDRradioButton.AutoSize = true;
            this.DDRradioButton.Location = new System.Drawing.Point(44, 22);
            this.DDRradioButton.Margin = new System.Windows.Forms.Padding(4);
            this.DDRradioButton.Name = "DDRradioButton";
            this.DDRradioButton.Size = new System.Drawing.Size(58, 20);
            this.DDRradioButton.TabIndex = 8;
            this.DDRradioButton.TabStop = true;
            this.DDRradioButton.Text = "DDR";
            this.DDRradioButton.UseVisualStyleBackColor = true;
            // 
            // SDRAMradioButton
            // 
            this.SDRAMradioButton.AutoSize = true;
            this.SDRAMradioButton.Location = new System.Drawing.Point(148, 22);
            this.SDRAMradioButton.Margin = new System.Windows.Forms.Padding(4);
            this.SDRAMradioButton.Name = "SDRAMradioButton";
            this.SDRAMradioButton.Size = new System.Drawing.Size(77, 20);
            this.SDRAMradioButton.TabIndex = 9;
            this.SDRAMradioButton.TabStop = true;
            this.SDRAMradioButton.Text = "SDRAM";
            this.SDRAMradioButton.UseVisualStyleBackColor = true;
            // 
            // label7
            // 
            this.label7.AutoSize = true;
            this.label7.Font = new System.Drawing.Font("Verdana", 8F, System.Drawing.FontStyle.Bold);
            this.label7.Location = new System.Drawing.Point(8, 507);
            this.label7.Margin = new System.Windows.Forms.Padding(4, 0, 4, 0);
            this.label7.Name = "label7";
            this.label7.Size = new System.Drawing.Size(103, 17);
            this.label7.TabIndex = 17;
            this.label7.Text = "Размер ОЗУ";
            // 
            // label8
            // 
            this.label8.AutoSize = true;
            this.label8.Font = new System.Drawing.Font("Verdana", 8F, System.Drawing.FontStyle.Bold);
            this.label8.Location = new System.Drawing.Point(8, 357);
            this.label8.Margin = new System.Windows.Forms.Padding(4, 0, 4, 0);
            this.label8.Name = "label8";
            this.label8.Size = new System.Drawing.Size(184, 34);
            this.label8.TabIndex = 19;
            this.label8.Text = "Выберите видеокарту\r\n из списка";
            // 
            // videocardName
            // 
            this.videocardName.FormattingEnabled = true;
            this.videocardName.Location = new System.Drawing.Point(291, 357);
            this.videocardName.Margin = new System.Windows.Forms.Padding(4);
            this.videocardName.Name = "videocardName";
            this.videocardName.Size = new System.Drawing.Size(275, 72);
            this.videocardName.TabIndex = 7;
            // 
            // label9
            // 
            this.label9.AutoSize = true;
            this.label9.Font = new System.Drawing.Font("Verdana", 8F, System.Drawing.FontStyle.Bold);
            this.label9.Location = new System.Drawing.Point(8, 583);
            this.label9.Margin = new System.Windows.Forms.Padding(4, 0, 4, 0);
            this.label9.Name = "label9";
            this.label9.Size = new System.Drawing.Size(169, 17);
            this.label9.TabIndex = 20;
            this.label9.Text = "Тип жёсткого диска";
            // 
            // SSDradioButton
            // 
            this.SSDradioButton.AutoSize = true;
            this.SSDradioButton.Location = new System.Drawing.Point(157, 23);
            this.SSDradioButton.Margin = new System.Windows.Forms.Padding(4);
            this.SSDradioButton.Name = "SSDradioButton";
            this.SSDradioButton.Size = new System.Drawing.Size(56, 20);
            this.SSDradioButton.TabIndex = 13;
            this.SSDradioButton.TabStop = true;
            this.SSDradioButton.Text = "SSD";
            this.SSDradioButton.UseVisualStyleBackColor = true;
            // 
            // HDDradioButton
            // 
            this.HDDradioButton.AutoSize = true;
            this.HDDradioButton.Location = new System.Drawing.Point(53, 23);
            this.HDDradioButton.Margin = new System.Windows.Forms.Padding(4);
            this.HDDradioButton.Name = "HDDradioButton";
            this.HDDradioButton.Size = new System.Drawing.Size(58, 20);
            this.HDDradioButton.TabIndex = 12;
            this.HDDradioButton.TabStop = true;
            this.HDDradioButton.Text = "HDD";
            this.HDDradioButton.UseVisualStyleBackColor = true;
            // 
            // hardDiskSize
            // 
            this.hardDiskSize.Location = new System.Drawing.Point(291, 661);
            this.hardDiskSize.Margin = new System.Windows.Forms.Padding(4);
            this.hardDiskSize.Maximum = new decimal(new int[] {
            16384,
            0,
            0,
            0});
            this.hardDiskSize.Minimum = new decimal(new int[] {
            256,
            0,
            0,
            0});
            this.hardDiskSize.Name = "hardDiskSize";
            this.hardDiskSize.ReadOnly = true;
            this.hardDiskSize.Size = new System.Drawing.Size(160, 22);
            this.hardDiskSize.TabIndex = 15;
            this.hardDiskSize.Value = new decimal(new int[] {
            256,
            0,
            0,
            0});
            this.hardDiskSize.ValueChanged += new System.EventHandler(this.hardDiskSize_ValueChanged_1);
            // 
            // label10
            // 
            this.label10.AutoSize = true;
            this.label10.Font = new System.Drawing.Font("Verdana", 8F, System.Drawing.FontStyle.Bold);
            this.label10.Location = new System.Drawing.Point(456, 663);
            this.label10.Margin = new System.Windows.Forms.Padding(4, 0, 4, 0);
            this.label10.Name = "label10";
            this.label10.Size = new System.Drawing.Size(28, 17);
            this.label10.TabIndex = 25;
            this.label10.Text = "ГБ";
            // 
            // label11
            // 
            this.label11.AutoSize = true;
            this.label11.Font = new System.Drawing.Font("Verdana", 8F, System.Drawing.FontStyle.Bold);
            this.label11.Location = new System.Drawing.Point(8, 670);
            this.label11.Margin = new System.Windows.Forms.Padding(4, 0, 4, 0);
            this.label11.Name = "label11";
            this.label11.Size = new System.Drawing.Size(198, 17);
            this.label11.TabIndex = 26;
            this.label11.Text = "Размер жёсткого диска";
            // 
            // groupBox1
            // 
            this.groupBox1.Controls.Add(this.radioButtonIntel);
            this.groupBox1.Controls.Add(this.radioButtonAmd);
            this.groupBox1.Location = new System.Drawing.Point(291, 112);
            this.groupBox1.Margin = new System.Windows.Forms.Padding(4);
            this.groupBox1.Name = "groupBox1";
            this.groupBox1.Padding = new System.Windows.Forms.Padding(4);
            this.groupBox1.Size = new System.Drawing.Size(276, 53);
            this.groupBox1.TabIndex = 29;
            this.groupBox1.TabStop = false;
            // 
            // groupBox2
            // 
            this.groupBox2.Controls.Add(this.DDRradioButton);
            this.groupBox2.Controls.Add(this.SDRAMradioButton);
            this.groupBox2.Location = new System.Drawing.Point(291, 444);
            this.groupBox2.Margin = new System.Windows.Forms.Padding(4);
            this.groupBox2.Name = "groupBox2";
            this.groupBox2.Padding = new System.Windows.Forms.Padding(4);
            this.groupBox2.Size = new System.Drawing.Size(267, 55);
            this.groupBox2.TabIndex = 30;
            this.groupBox2.TabStop = false;
            // 
            // groupBox3
            // 
            this.groupBox3.Controls.Add(this.HDDradioButton);
            this.groupBox3.Controls.Add(this.SSDradioButton);
            this.groupBox3.Location = new System.Drawing.Point(281, 570);
            this.groupBox3.Margin = new System.Windows.Forms.Padding(4);
            this.groupBox3.Name = "groupBox3";
            this.groupBox3.Padding = new System.Windows.Forms.Padding(4);
            this.groupBox3.Size = new System.Drawing.Size(267, 59);
            this.groupBox3.TabIndex = 31;
            this.groupBox3.TabStop = false;
            // 
            // RamLabel
            // 
            this.RamLabel.AutoSize = true;
            this.RamLabel.Location = new System.Drawing.Point(503, 521);
            this.RamLabel.Margin = new System.Windows.Forms.Padding(4, 0, 4, 0);
            this.RamLabel.Name = "RamLabel";
            this.RamLabel.Size = new System.Drawing.Size(33, 16);
            this.RamLabel.TabIndex = 35;
            this.RamLabel.Text = "4 ГБ";
            // 
            // formGroupBox
            // 
            this.formGroupBox.Controls.Add(this.currentTimeLabel);
            this.formGroupBox.Controls.Add(this.lastActionLabel);
            this.formGroupBox.Controls.Add(this.countOfOrdersLabel);
            this.formGroupBox.Controls.Add(this.currentDateLabel);
            this.formGroupBox.Controls.Add(this.phoneTextBox);
            this.formGroupBox.Controls.Add(this.nameTextBox);
            this.formGroupBox.Controls.Add(this.label14);
            this.formGroupBox.Controls.Add(this.label13);
            this.formGroupBox.Controls.Add(this.label2);
            this.formGroupBox.Controls.Add(this.RamLabel);
            this.formGroupBox.Controls.Add(this.computerType);
            this.formGroupBox.Controls.Add(this.label3);
            this.formGroupBox.Controls.Add(this.selectedCPU);
            this.formGroupBox.Controls.Add(this.groupBox3);
            this.formGroupBox.Controls.Add(this.label4);
            this.formGroupBox.Controls.Add(this.groupBox2);
            this.formGroupBox.Controls.Add(this.label5);
            this.formGroupBox.Controls.Add(this.groupBox1);
            this.formGroupBox.Controls.Add(this.videoManufacturer);
            this.formGroupBox.Controls.Add(this.discreteCheckBox);
            this.formGroupBox.Controls.Add(this.label11);
            this.formGroupBox.Controls.Add(this.RAMTracker);
            this.formGroupBox.Controls.Add(this.label10);
            this.formGroupBox.Controls.Add(this.label6);
            this.formGroupBox.Controls.Add(this.hardDiskSize);
            this.formGroupBox.Controls.Add(this.label7);
            this.formGroupBox.Controls.Add(this.label9);
            this.formGroupBox.Controls.Add(this.videocardName);
            this.formGroupBox.Controls.Add(this.label8);
            this.formGroupBox.Location = new System.Drawing.Point(0, 87);
            this.formGroupBox.Margin = new System.Windows.Forms.Padding(4);
            this.formGroupBox.Name = "formGroupBox";
            this.formGroupBox.Padding = new System.Windows.Forms.Padding(4);
            this.formGroupBox.Size = new System.Drawing.Size(609, 823);
            this.formGroupBox.TabIndex = 38;
            this.formGroupBox.TabStop = false;
            // 
            // currentTimeLabel
            // 
            this.currentTimeLabel.AutoSize = true;
            this.currentTimeLabel.Location = new System.Drawing.Point(8, 36);
            this.currentTimeLabel.Margin = new System.Windows.Forms.Padding(4, 0, 4, 0);
            this.currentTimeLabel.Name = "currentTimeLabel";
            this.currentTimeLabel.Size = new System.Drawing.Size(51, 16);
            this.currentTimeLabel.TabIndex = 44;
            this.currentTimeLabel.Text = "Время:";
            // 
            // lastActionLabel
            // 
            this.lastActionLabel.AutoSize = true;
            this.lastActionLabel.Location = new System.Drawing.Point(331, 20);
            this.lastActionLabel.Margin = new System.Windows.Forms.Padding(4, 0, 4, 0);
            this.lastActionLabel.Name = "lastActionLabel";
            this.lastActionLabel.Size = new System.Drawing.Size(148, 16);
            this.lastActionLabel.TabIndex = 43;
            this.lastActionLabel.Text = "Последнее действие:";
            // 
            // countOfOrdersLabel
            // 
            this.countOfOrdersLabel.AutoSize = true;
            this.countOfOrdersLabel.Location = new System.Drawing.Point(331, 36);
            this.countOfOrdersLabel.Margin = new System.Windows.Forms.Padding(4, 0, 4, 0);
            this.countOfOrdersLabel.Name = "countOfOrdersLabel";
            this.countOfOrdersLabel.Size = new System.Drawing.Size(137, 16);
            this.countOfOrdersLabel.TabIndex = 42;
            this.countOfOrdersLabel.Text = "Количество заявок:";
            // 
            // currentDateLabel
            // 
            this.currentDateLabel.AutoSize = true;
            this.currentDateLabel.Location = new System.Drawing.Point(7, 20);
            this.currentDateLabel.Margin = new System.Windows.Forms.Padding(4, 0, 4, 0);
            this.currentDateLabel.Name = "currentDateLabel";
            this.currentDateLabel.Size = new System.Drawing.Size(103, 16);
            this.currentDateLabel.TabIndex = 41;
            this.currentDateLabel.Text = "Текущая дата: ";
            // 
            // phoneTextBox
            // 
            this.phoneTextBox.Location = new System.Drawing.Point(289, 766);
            this.phoneTextBox.Margin = new System.Windows.Forms.Padding(4);
            this.phoneTextBox.MaxLength = 13;
            this.phoneTextBox.Name = "phoneTextBox";
            this.phoneTextBox.Size = new System.Drawing.Size(249, 22);
            this.phoneTextBox.TabIndex = 40;
            // 
            // nameTextBox
            // 
            this.nameTextBox.Location = new System.Drawing.Point(289, 716);
            this.nameTextBox.Margin = new System.Windows.Forms.Padding(4);
            this.nameTextBox.Name = "nameTextBox";
            this.nameTextBox.Size = new System.Drawing.Size(249, 22);
            this.nameTextBox.TabIndex = 16;
            // 
            // label14
            // 
            this.label14.AutoSize = true;
            this.label14.Font = new System.Drawing.Font("Verdana", 8F, System.Drawing.FontStyle.Bold);
            this.label14.Location = new System.Drawing.Point(8, 769);
            this.label14.Margin = new System.Windows.Forms.Padding(4, 0, 4, 0);
            this.label14.Name = "label14";
            this.label14.Size = new System.Drawing.Size(181, 34);
            this.label14.TabIndex = 38;
            this.label14.Text = "Ваш номер телефона\r\n(+375xxxxxxxxx)\r\n";
            // 
            // label13
            // 
            this.label13.AutoSize = true;
            this.label13.Font = new System.Drawing.Font("Verdana", 8F, System.Drawing.FontStyle.Bold);
            this.label13.Location = new System.Drawing.Point(11, 726);
            this.label13.Margin = new System.Windows.Forms.Padding(4, 0, 4, 0);
            this.label13.Name = "label13";
            this.label13.Size = new System.Drawing.Size(198, 17);
            this.label13.TabIndex = 37;
            this.label13.Text = "Как к вам обращаться?";
            // 
            // menuStrip1
            // 
            this.menuStrip1.ImageScalingSize = new System.Drawing.Size(20, 20);
            this.menuStrip1.Items.AddRange(new System.Windows.Forms.ToolStripItem[] {
            this.поискToolStripMenuItem,
            this.сортировкаToolStripMenuItem,
            this.сохранитьToolStripMenuItem,
            this.сохраненныеЗаявкиToolStripMenuItem,
            this.оПрограммеToolStripMenuItem});
            this.menuStrip1.Location = new System.Drawing.Point(0, 0);
            this.menuStrip1.Name = "menuStrip1";
            this.menuStrip1.Size = new System.Drawing.Size(625, 28);
            this.menuStrip1.TabIndex = 39;
            this.menuStrip1.Text = "menuStrip1";
            // 
            // поискToolStripMenuItem
            // 
            this.поискToolStripMenuItem.Name = "поискToolStripMenuItem";
            this.поискToolStripMenuItem.Size = new System.Drawing.Size(66, 24);
            this.поискToolStripMenuItem.Text = "Поиск";
            this.поискToolStripMenuItem.Click += new System.EventHandler(this.поискToolStripMenuItem_Click);
            // 
            // сортировкаToolStripMenuItem
            // 
            this.сортировкаToolStripMenuItem.Name = "сортировкаToolStripMenuItem";
            this.сортировкаToolStripMenuItem.Size = new System.Drawing.Size(106, 24);
            this.сортировкаToolStripMenuItem.Text = "Сортировка";
            this.сортировкаToolStripMenuItem.Click += new System.EventHandler(this.сортировкаToolStripMenuItem_Click);
            // 
            // сохранитьToolStripMenuItem
            // 
            this.сохранитьToolStripMenuItem.Name = "сохранитьToolStripMenuItem";
            this.сохранитьToolStripMenuItem.Size = new System.Drawing.Size(97, 24);
            this.сохранитьToolStripMenuItem.Text = "Сохранить";
            this.сохранитьToolStripMenuItem.Click += new System.EventHandler(this.сохранитьToolStripMenuItem_Click);
            // 
            // сохраненныеЗаявкиToolStripMenuItem
            // 
            this.сохраненныеЗаявкиToolStripMenuItem.Name = "сохраненныеЗаявкиToolStripMenuItem";
            this.сохраненныеЗаявкиToolStripMenuItem.Size = new System.Drawing.Size(170, 24);
            this.сохраненныеЗаявкиToolStripMenuItem.Text = "Сохраненные заявки";
            this.сохраненныеЗаявкиToolStripMenuItem.Click += new System.EventHandler(this.сохраненныеЗаявкиToolStripMenuItem_Click);
            // 
            // оПрограммеToolStripMenuItem
            // 
            this.оПрограммеToolStripMenuItem.Name = "оПрограммеToolStripMenuItem";
            this.оПрограммеToolStripMenuItem.Size = new System.Drawing.Size(131, 24);
            this.оПрограммеToolStripMenuItem.Text = "О программе▾";
            this.оПрограммеToolStripMenuItem.Click += new System.EventHandler(this.оПрограммеToolStripMenuItem_Click);
            // 
            // toolBarGroupBox
            // 
            this.toolBarGroupBox.BackColor = System.Drawing.SystemColors.ControlLight;
            this.toolBarGroupBox.Controls.Add(this.redoToolBarBtn);
            this.toolBarGroupBox.Controls.Add(this.undoToolBarBtn);
            this.toolBarGroupBox.Controls.Add(this.orderDeleteToolBarBtn);
            this.toolBarGroupBox.Controls.Add(this.ClearToolBarBtn);
            this.toolBarGroupBox.Controls.Add(this.sortToolBarBtn);
            this.toolBarGroupBox.Controls.Add(this.searchToolBarBtn);
            this.toolBarGroupBox.FlatStyle = System.Windows.Forms.FlatStyle.Popup;
            this.toolBarGroupBox.Location = new System.Drawing.Point(8, 33);
            this.toolBarGroupBox.Margin = new System.Windows.Forms.Padding(4);
            this.toolBarGroupBox.Name = "toolBarGroupBox";
            this.toolBarGroupBox.Padding = new System.Windows.Forms.Padding(4);
            this.toolBarGroupBox.Size = new System.Drawing.Size(601, 54);
            this.toolBarGroupBox.TabIndex = 41;
            this.toolBarGroupBox.TabStop = false;
            // 
            // redoToolBarBtn
            // 
            this.redoToolBarBtn.Location = new System.Drawing.Point(556, 18);
            this.redoToolBarBtn.Margin = new System.Windows.Forms.Padding(4);
            this.redoToolBarBtn.Name = "redoToolBarBtn";
            this.redoToolBarBtn.Size = new System.Drawing.Size(37, 28);
            this.redoToolBarBtn.TabIndex = 44;
            this.redoToolBarBtn.Text = ">";
            this.redoToolBarBtn.UseVisualStyleBackColor = true;
            this.redoToolBarBtn.Click += new System.EventHandler(this.redoToolBarBtn_Click);
            // 
            // undoToolBarBtn
            // 
            this.undoToolBarBtn.Location = new System.Drawing.Point(521, 18);
            this.undoToolBarBtn.Margin = new System.Windows.Forms.Padding(4);
            this.undoToolBarBtn.Name = "undoToolBarBtn";
            this.undoToolBarBtn.Size = new System.Drawing.Size(37, 28);
            this.undoToolBarBtn.TabIndex = 43;
            this.undoToolBarBtn.Text = "<";
            this.undoToolBarBtn.UseVisualStyleBackColor = true;
            this.undoToolBarBtn.Click += new System.EventHandler(this.undoToolBarBtn_Click);
            // 
            // orderDeleteToolBarBtn
            // 
            this.orderDeleteToolBarBtn.Location = new System.Drawing.Point(335, 18);
            this.orderDeleteToolBarBtn.Margin = new System.Windows.Forms.Padding(4);
            this.orderDeleteToolBarBtn.Name = "orderDeleteToolBarBtn";
            this.orderDeleteToolBarBtn.Size = new System.Drawing.Size(143, 28);
            this.orderDeleteToolBarBtn.TabIndex = 42;
            this.orderDeleteToolBarBtn.Text = "Удалить заявки";
            this.orderDeleteToolBarBtn.UseVisualStyleBackColor = true;
            this.orderDeleteToolBarBtn.Click += new System.EventHandler(this.orderDeleteToolBarBtn_Click);
            // 
            // ClearToolBarBtn
            // 
            this.ClearToolBarBtn.Location = new System.Drawing.Point(227, 18);
            this.ClearToolBarBtn.Margin = new System.Windows.Forms.Padding(4);
            this.ClearToolBarBtn.Name = "ClearToolBarBtn";
            this.ClearToolBarBtn.Size = new System.Drawing.Size(100, 28);
            this.ClearToolBarBtn.TabIndex = 2;
            this.ClearToolBarBtn.Text = "Очистить";
            this.ClearToolBarBtn.UseVisualStyleBackColor = true;
            this.ClearToolBarBtn.Click += new System.EventHandler(this.ClearToolBarBtn_Click);
            // 
            // sortToolBarBtn
            // 
            this.sortToolBarBtn.Location = new System.Drawing.Point(119, 17);
            this.sortToolBarBtn.Margin = new System.Windows.Forms.Padding(4);
            this.sortToolBarBtn.Name = "sortToolBarBtn";
            this.sortToolBarBtn.Size = new System.Drawing.Size(100, 28);
            this.sortToolBarBtn.TabIndex = 1;
            this.sortToolBarBtn.Text = "Сортировка";
            this.sortToolBarBtn.UseVisualStyleBackColor = true;
            this.sortToolBarBtn.Click += new System.EventHandler(this.sortToolBarBtn_Click);
            // 
            // searchToolBarBtn
            // 
            this.searchToolBarBtn.Location = new System.Drawing.Point(11, 17);
            this.searchToolBarBtn.Margin = new System.Windows.Forms.Padding(4);
            this.searchToolBarBtn.Name = "searchToolBarBtn";
            this.searchToolBarBtn.Size = new System.Drawing.Size(100, 28);
            this.searchToolBarBtn.TabIndex = 0;
            this.searchToolBarBtn.Text = "Поиск";
            this.searchToolBarBtn.UseVisualStyleBackColor = true;
            this.searchToolBarBtn.Click += new System.EventHandler(this.searchToolBarBtn_Click);
            // 
            // Form1
            // 
            this.AutoScaleDimensions = new System.Drawing.SizeF(8F, 16F);
            this.AutoScaleMode = System.Windows.Forms.AutoScaleMode.Font;
            this.ClientSize = new System.Drawing.Size(625, 914);
            this.Controls.Add(this.toolBarGroupBox);
            this.Controls.Add(this.formGroupBox);
            this.Controls.Add(this.menuStrip1);
            this.KeyPreview = true;
            this.MainMenuStrip = this.menuStrip1;
            this.Margin = new System.Windows.Forms.Padding(4);
            this.Name = "Form1";
            this.Text = "Form1";
            ((System.ComponentModel.ISupportInitialize)(this.RAMTracker)).EndInit();
            ((System.ComponentModel.ISupportInitialize)(this.hardDiskSize)).EndInit();
            this.groupBox1.ResumeLayout(false);
            this.groupBox1.PerformLayout();
            this.groupBox2.ResumeLayout(false);
            this.groupBox2.PerformLayout();
            this.groupBox3.ResumeLayout(false);
            this.groupBox3.PerformLayout();
            this.formGroupBox.ResumeLayout(false);
            this.formGroupBox.PerformLayout();
            this.menuStrip1.ResumeLayout(false);
            this.menuStrip1.PerformLayout();
            this.toolBarGroupBox.ResumeLayout(false);
            this.ResumeLayout(false);
            this.PerformLayout();

        }


        #endregion
        public System.Windows.Forms.ComboBox computerType;
        private System.Windows.Forms.Label label2;
        private System.Windows.Forms.Label label3;
        public System.Windows.Forms.RadioButton radioButtonAmd;
        public System.Windows.Forms.RadioButton radioButtonIntel;
        public System.Windows.Forms.CheckedListBox selectedCPU;
        private System.Windows.Forms.Label label4;
        private System.Windows.Forms.Label label5;
        public System.Windows.Forms.ListBox videoManufacturer;
        public System.Windows.Forms.CheckBox discreteCheckBox;
        public System.Windows.Forms.TrackBar RAMTracker;
        private System.Windows.Forms.Label label6;
        public System.Windows.Forms.RadioButton DDRradioButton;
        public System.Windows.Forms.RadioButton SDRAMradioButton;
        private System.Windows.Forms.Label label7;
        private System.Windows.Forms.Label label8;
        public System.Windows.Forms.CheckedListBox videocardName;
        private System.Windows.Forms.Label label9;
        public System.Windows.Forms.RadioButton SSDradioButton;
        public System.Windows.Forms.RadioButton HDDradioButton;
        public System.Windows.Forms.NumericUpDown hardDiskSize;
        private System.Windows.Forms.Label label10;
        private System.Windows.Forms.Label label11;
        private System.Windows.Forms.GroupBox groupBox1;
        private System.Windows.Forms.GroupBox groupBox2;
        private System.Windows.Forms.GroupBox groupBox3;
        private System.Windows.Forms.Label RamLabel;
        private System.Windows.Forms.GroupBox formGroupBox;
        private System.Windows.Forms.MenuStrip menuStrip1;
        private System.Windows.Forms.ToolStripMenuItem поискToolStripMenuItem;
        private System.Windows.Forms.ToolStripMenuItem сохранитьToolStripMenuItem;
        private System.Windows.Forms.ToolStripMenuItem оПрограммеToolStripMenuItem;
        private System.Windows.Forms.ToolStripMenuItem сортировкаToolStripMenuItem;
        private System.Windows.Forms.Label label13;
        public System.Windows.Forms.TextBox phoneTextBox;
        public System.Windows.Forms.TextBox nameTextBox;
        private System.Windows.Forms.Label label14;
        private System.Windows.Forms.ToolStripMenuItem сохраненныеЗаявкиToolStripMenuItem;
        private System.Windows.Forms.GroupBox toolBarGroupBox;
        private System.Windows.Forms.Button ClearToolBarBtn;
        private System.Windows.Forms.Button sortToolBarBtn;
        private System.Windows.Forms.Button searchToolBarBtn;
        private System.Windows.Forms.Button orderDeleteToolBarBtn;
        public System.Windows.Forms.Button redoToolBarBtn;
        public System.Windows.Forms.Button undoToolBarBtn;
        private System.Windows.Forms.Label currentDateLabel;
        private System.Windows.Forms.Label lastActionLabel;
        private System.Windows.Forms.Label countOfOrdersLabel;
        private System.Windows.Forms.Label currentTimeLabel;
    }
}

