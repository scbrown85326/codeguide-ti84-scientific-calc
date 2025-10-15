flowchart TD
    Start[User visits app]
    Start --> SignIn[Sign in or Sign up]
    SignIn --> AuthCheck{Authenticated
    ?}
    AuthCheck -->|Yes| Dashboard[Dashboard page with Calculator component]
    AuthCheck -->|No| SignIn
    Dashboard --> LoadCalc[Load Calculator component\nfetch user history and settings]
    LoadCalc --> Display[Display calculator interface]
    Display --> Keypad[Keypad input]
    Keypad --> CalcEngine[Calculator Engine in lib slash calculator dash engine]
    CalcEngine --> Display
    Display --> SaveHistory[Save calculation to database]
    SaveHistory --> APIHistory[POST api slash history route]
    APIHistory --> DB[PostgreSQL via Drizzle ORM]
    Dashboard --> Settings[Open settings dialog]
    Settings --> UpdateSettings[POST api slash settings route]
    UpdateSettings --> DB