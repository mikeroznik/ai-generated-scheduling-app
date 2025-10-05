# Game Scheduling and Score-keeper Management App

A comprehensive web application for managing hockey game schedules and score-keeper assignments. Upload Excel files, manage score-keepers, assign them to games based on eligibility rules, and export updated schedules.

## Features

- 📊 **Excel File Import/Export** - Upload game schedules and export with score-keeper assignments
- 🗓️ **Dual View Modes** - Switch between table and calendar views
- 👥 **Score-keeper Management** - Add, edit, and manage score-keepers with preferences
- 🎯 **Smart Assignment Logic** - Automatic eligibility checking based on team conflicts, availability, and rink preferences
- 📈 **Real-time Statistics** - Track monthly and all-time game assignments per score-keeper
- 🔄 **Column Mapping** - Flexible Excel import with custom column mapping
- 📱 **Responsive Design** - Works seamlessly on desktop and mobile devices

## Getting Started

### Prerequisites

- Modern web browser (Chrome, Firefox, Safari, Edge)
- Excel files (.xlsx or .xls format) with game schedule data

### Initial Setup

1. **Access the Application**
   - Open the web application in your browser
   - You'll see the welcome screen with file upload area

2. **Upload Your Excel File**
   - Click "Choose File" or drag and drop your Excel file
   - Supported formats: .xlsx, .xls
   - The file should contain columns for: Date, Time, Rink, Home Team, Away Team

## Using the Application

### 1. Excel File Import and Column Mapping

When you upload an Excel file, the **Column Mapping Modal** will appear:

#### Column Mapping Interface
- **Preview Section**: Shows first 6 rows and 10 columns of your Excel data
- **Mapping Controls**: Dropdown menus to map your Excel columns to app fields
- **Header Row Toggle**: Check/uncheck if your first row contains headers

#### Required Fields (marked with red asterisk):
- **Date**: Column containing game dates
- **Time**: Column containing game times  
- **Rink**: Column containing rink/venue information
- **Home Team**: Column containing home team names
- **Away Team**: Column containing away team names

#### Optional Fields:
- **Score Keeper**: Column containing existing score-keeper assignments (if any)

#### Steps:
1. Review the data preview on the right side
2. Use dropdown menus to map each field to the correct Excel column
3. Toggle "First row contains headers" if applicable
4. Click "Import Games" to process the file

**Auto-Detection**: The app automatically attempts to map columns based on header names containing keywords like "date", "time", "rink", "home", "away", etc.

### 2. Managing Score-keepers

#### Adding a New Score-keeper
1. In the **Score Keepers** panel (right sidebar), click "Add New"
2. Fill in the score-keeper details:
   - **Name**: Score-keeper's full name
   - **Restricted Teams**: Teams they cannot score-keep for (due to conflicts of interest)
   - **Available Days**: Days they're available (leave empty for all days)
   - **No-Go Rinks**: Rinks they cannot/will not work at

#### Editing Score-keepers
1. Click the edit icon (pencil) next to any score-keeper
2. Modify their information in the modal
3. Click "Save" to update

#### Deleting Score-keepers
1. Click the delete icon (trash) next to any score-keeper
2. Confirm the deletion

### 3. Viewing Games

#### Table View (Default)
- Shows all games in a sortable table format
- Displays: Date & Time, Rink, Teams, Score Keeper assignment status
- Click any row to open game details

#### Calendar View
- Switch using the "Calendar" button in the header
- Navigate months using arrow buttons
- Games appear as colored blocks on their respective dates
- Green blocks: Games with assigned score-keepers
- Blue blocks: Games without score-keepers
- Click any game block to open details

### 4. Assigning Score-keepers to Games

#### Opening Game Details
1. Click on any game in either table or calendar view
2. The **Game Modal** will open showing:
   - Game date, time, rink, and teams
   - Dropdown list of eligible score-keepers

#### Score-keeper Eligibility Rules
A score-keeper is eligible for a game if:
- ✅ They're not already assigned to another game that day at a different rink
- ✅ None of their restricted teams are playing anywhere that day
- ✅ The game rink is not in their no-go rinks list
- ✅ The game day matches their available days (if specified)

#### Making Assignments
1. Select a score-keeper from the dropdown
2. Click "Assign" to confirm
3. The assignment is immediately saved and reflected in all views

### 5. Statistics Tracking

The **Statistics Panel** (right sidebar) shows:
- **Current Month**: Games assigned this month for each score-keeper
- **All Time**: Total games assigned for each score-keeper
- **Historical Data**: Previous months' assignments

Statistics update automatically when assignments are made or changed.

### 6. Exporting Updated Schedule

1. Click the "Export Excel" button in the header
2. The original Excel file is updated with score-keeper assignments
3. File downloads automatically as "updated_schedule.xlsx"
4. Score-keeper assignments are added to the appropriate column

## Tips and Best Practices

### Excel File Preparation
- **Date Format**: Use standard date formats (MM/DD/YYYY, DD/MM/YYYY, etc.)
- **Time Format**: Use standard time formats (HH:MM AM/PM, 24-hour format)
- **Consistent Data**: Ensure team names and rink names are consistent throughout
- **Headers**: Use descriptive column headers for easier auto-mapping

### Score-keeper Management
- **Team Restrictions**: Add teams where score-keepers have conflicts of interest (family members, coaching roles, etc.)
- **Availability**: Use day restrictions for part-time score-keepers
- **Rink Preferences**: Use no-go rinks for accessibility or travel concerns

### Assignment Strategy
- **Review Eligibility**: Check why certain score-keepers aren't available for specific games
- **Balance Workload**: Monitor statistics to ensure fair distribution of assignments
- **Plan Ahead**: Use calendar view to see upcoming games and plan assignments

## Troubleshooting

### Excel Import Issues
- **File Not Reading**: Ensure file is in .xlsx or .xls format
- **Missing Data**: Check that all required columns are mapped correctly
- **Date/Time Errors**: Verify date and time formats in your Excel file

### Score-keeper Assignment Issues
- **No Eligible Score-keepers**: Review eligibility rules and score-keeper restrictions
- **Assignment Not Saving**: Refresh the page and try again

### Performance Issues
- **Large Files**: For files with 1000+ games, import may take a few seconds
- **Browser Memory**: Close other browser tabs if experiencing slowdowns

## Data Storage

- **Score-keepers**: Stored locally in your browser (localStorage)
- **Game Data**: Processed from Excel files, not permanently stored
- **Assignments**: Maintained during session, exported to Excel for persistence

## Browser Compatibility

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

## Support

For issues or feature requests, please check that:
1. Your Excel file format is supported
2. All required columns are properly mapped
3. Score-keeper restrictions are correctly configured
4. Your browser is up to date

---

**Version**: 1.0.0  
**Last Updated**: January 2025