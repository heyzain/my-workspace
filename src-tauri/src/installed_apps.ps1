$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false)
$shell = New-Object -ComObject Shell.Application
$folder = $shell.NameSpace('shell:AppsFolder')
if ($null -eq $folder) { exit 3 }
$selected = $env:MY_WORKSPACE_SELECTED_APP_ID
if ($selected) {
    # Select only from the Shell catalog. No paths, arguments, or scripts supplied by the UI are executed.
    foreach ($item in $folder.Items()) {
        if ([string]$item.Path -ceq $selected) {
            $item.InvokeVerb('open')
            exit 0
        }
    }
    exit 4
}
$apps = @(foreach ($item in $folder.Items()) {
    if ($item.Name -and $item.Path) {
        [pscustomobject]@{ id = [string]$item.Path; name = [string]$item.Name }
    }
})
ConvertTo-Json -InputObject $apps -Compress
