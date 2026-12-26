# Default is a local plan. Supply only an approved, credit-protected account.
[CmdletBinding()]
param(
  [Parameter(Mandatory)] [ValidateSet('Azure','Google')] [string]$Provider,
  [Parameter(Mandatory)] [ValidatePattern('^[a-zA-Z0-9-]+$')] [string]$Account,
  [Parameter(Mandatory)] [ValidatePattern('^[a-z0-9-]+$')] [string]$Location,
  [Parameter(Mandatory)] [ipaddress]$OperatorIP,
  [Parameter(Mandatory)] [string]$PublicKey,
  [decimal]$Credit,
  [decimal]$EstimatedTotal,
  [datetime]$ValidUntil,
  [switch]$TrialProtectionVerified,
  [switch]$Activate
)
$ErrorActionPreference='Stop'
$name='krik-live'
function Invoke-CloudCommand([string]$Tool,[string[]]$Options) {
  if (!$Activate) { Write-Output "$Tool $($Options -join ' ')"; return }
  & $Tool @Options
  if ($LASTEXITCODE) { throw "$Tool failed. Inspect partial resources before retrying." }
}
if ($OperatorIP.AddressFamily -ne 'InterNetwork') { throw 'Provide the operator IPv4 address' }
if ($Activate) {
  if (!$TrialProtectionVerified -or $Credit -le $EstimatedTotal -or $EstimatedTotal -le 0 -or $ValidUntil -lt [datetime]'2027-02-01') {
    throw 'Confirm trial protection, sufficient remaining credit and expiry before activation'
  }
  if ((Get-Content -LiteralPath $PublicKey -First 1) -notmatch '^ssh-(rsa|ed25519) ') { throw 'SSH public key required' }
}
if ($Provider -eq 'Azure') {
  $scope=@('--subscription',$Account,'--resource-group',$name)
  Invoke-CloudCommand az @('group','create','--name',$name,'--location',$Location,'--subscription',$Account)
  Invoke-CloudCommand az (@('network','nsg','create','--name',$name)+$scope)
  Invoke-CloudCommand az (@('network','nsg','rule','create','--nsg-name',$name,'--name','web','--priority','200','--protocol','Tcp','--destination-port-ranges','80','443')+$scope)
  Invoke-CloudCommand az (@('network','nsg','rule','create','--nsg-name',$name,'--name','operator','--priority','210','--protocol','Tcp','--source-address-prefixes',"$OperatorIP/32",'--destination-port-ranges','22')+$scope)
  Invoke-CloudCommand az (@('vm','create','--name',$name,'--location',$Location,'--size','Standard_B2s','--image','Ubuntu2404','--admin-username','krikops','--ssh-key-values',$PublicKey,'--nsg',$name,'--nsg-rule','NONE','--public-ip-sku','Standard','--os-disk-size-gb','32','--storage-sku','StandardSSD_LRS')+$scope)
} else {
  $scope=@('--project',$Account)
  Invoke-CloudCommand gcloud (@('compute','networks','create',$name,'--subnet-mode=auto')+$scope)
  Invoke-CloudCommand gcloud (@('compute','firewall-rules','create','krik-web',"--network=$name",'--allow=tcp:80,tcp:443','--source-ranges=0.0.0.0/0',"--target-tags=$name")+$scope)
  Invoke-CloudCommand gcloud (@('compute','firewall-rules','create','krik-operator',"--network=$name",'--allow=tcp:22',"--source-ranges=$OperatorIP/32","--target-tags=$name")+$scope)
  $key=if ($Activate) { Get-Content -LiteralPath $PublicKey -First 1 } else { '<public-key>' }
  Invoke-CloudCommand gcloud (@('compute','instances','create',$name,"--zone=$Location",'--machine-type=e2-medium','--provisioning-model=STANDARD','--image-family=ubuntu-2404-lts-amd64','--image-project=ubuntu-os-cloud','--boot-disk-size=32GB','--boot-disk-type=pd-balanced','--no-boot-disk-auto-delete','--no-service-account','--no-scopes',"--network=$name","--tags=$name","--metadata=block-project-ssh-keys=true,ssh-keys=krikops:$key")+$scope)
}
