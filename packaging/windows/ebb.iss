; Ebb installer (Inno Setup 6, preinstalled on GitHub's windows-latest).
; Per-user install: no admin prompt, Start menu entry, optional desktop
; icon, normal uninstall from Settings > Apps. Built by bundle-windows.ps1.
#ifndef AppVersion
  #define AppVersion "0.0.0"
#endif
#ifndef StageDir
  #error StageDir must be defined
#endif

[Setup]
AppId={{6B1E2C4A-8F3D-4E57-9A1B-EBB000000001}
AppName=Ebb
AppVersion={#AppVersion}
AppPublisher=Ebb
AppPublisherURL=https://kaiyao7572-creator.github.io/ebb/
DefaultDirName={localappdata}\Programs\Ebb
DefaultGroupName=Ebb
DisableProgramGroupPage=yes
DisableDirPage=yes
; The wizard: Welcome -> Terms (must accept) -> Shortcuts -> Ready -> Install
; -> Finish ("Open Ebb" ticked). Silent self-updates skip every page.
DisableWelcomePage=no
LicenseFile=TERMS.txt
WizardImageFile=wizard-100.bmp,wizard-200.bmp
WizardSmallImageFile=small-100.bmp,small-200.bmp
PrivilegesRequired=lowest
CloseApplications=yes
RestartApplications=no
OutputDir={#OutputDir}
OutputBaseFilename=Ebb-{#AppVersion}-windows-x64-setup
SetupIconFile={#IconFile}
UninstallDisplayIcon={app}\Ebb.exe
Compression=lzma2/max
SolidCompression=yes
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
WizardStyle=modern

[Messages]
WelcomeLabel1=Install Ebb
WelcomeLabel2=This will put Ebb {#AppVersion}, a calm and fast music player, on your computer.%n%nIt takes a few seconds and needs no administrator password.
FinishedHeadingLabel=Ebb is installed
FinishedLabel=You can open Ebb any time from the Start menu: press the Windows key and type Ebb.
ClickFinish=Click Finish to close this window.

[Tasks]
Name: "desktopicon"; Description: "Create a desktop icon"; GroupDescription: "Shortcuts:"

[Files]
Source: "{#StageDir}\Ebb.exe"; DestDir: "{app}"; Flags: ignoreversion
Source: "{#StageDir}\THIRD-PARTY-LICENSES.html"; DestDir: "{app}"; Flags: ignoreversion
Source: "TERMS.txt"; DestDir: "{app}"; Flags: ignoreversion

[Icons]
Name: "{autoprograms}\Ebb"; Filename: "{app}\Ebb.exe"
Name: "{autodesktop}\Ebb"; Filename: "{app}\Ebb.exe"; Tasks: desktopicon

[Run]
Filename: "{app}\Ebb.exe"; Description: "Open Ebb"; Flags: nowait postinstall skipifsilent
; A silent self-update (`Ebb-setup.exe /VERYSILENT ... /UPDATE=1`) relaunches Ebb.
Filename: "{app}\Ebb.exe"; Flags: nowait; Check: IsUpdate

[Code]
function IsUpdate(): Boolean;
begin
  Result := ExpandConstant('{param:UPDATE|0}') = '1';
end;

{ Ebb starts its own update and then closes. Wait up to 30 seconds until Windows
  lets go of the old Ebb.exe. Without this the copy can stop with code 5, and
  Ebb does not come back. Adding nothing to the file tells if it is free. }
function PrepareToInstall(var NeedsRestart: Boolean): String;
var
  Exe: String;
  Waits: Integer;
begin
  Result := '';
  Exe := ExpandConstant('{app}\Ebb.exe');
  Waits := 0;
  while IsUpdate() and FileExists(Exe) and (Waits < 150)
    and not SaveStringToFile(Exe, '', True) do
  begin
    Sleep(200);
    Waits := Waits + 1;
  end;
end;
