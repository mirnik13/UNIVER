import jenkins.model.Jenkins
import jenkins.install.InstallState
import hudson.security.HudsonPrivateSecurityRealm
import hudson.security.FullControlOnceLoggedInAuthorizationStrategy
import hudson.plugins.git.GitSCM
import hudson.plugins.git.UserRemoteConfig
import hudson.plugins.git.BranchSpec
import org.jenkinsci.plugins.workflow.job.WorkflowJob
import org.jenkinsci.plugins.workflow.cps.CpsScmFlowDefinition

def instance=Jenkins.get()
def password=System.getenv('LAB10_JENKINS_PASSWORD')
if (instance.securityRealm.getClass()!=HudsonPrivateSecurityRealm && password) {
    def realm=new HudsonPrivateSecurityRealm(false)
    realm.createAccount('lab10',password)
    instance.setSecurityRealm(realm)
    def strategy=new FullControlOnceLoggedInAuthorizationStrategy()
    strategy.setAllowAnonymousRead(false)
    instance.setAuthorizationStrategy(strategy)
}
instance.setNumExecutors(1)
instance.setInstallState(InstallState.RUNNING)
if (instance.getItem('RIOT-CICD')==null) {
    def job=instance.createProject(WorkflowJob,'RIOT-CICD')
    def scm=new GitSCM([new UserRemoteConfig('git://127.0.0.1:19418/rental-ci.git',null,null,null)], [new BranchSpec('*/main')], false, [], null, null, [])
    def definition=new CpsScmFlowDefinition(scm,'Jenkinsfile')
    definition.setLightweight(true)
    job.setDefinition(definition)
    job.save()
}
instance.save()
println('Lab10 Jenkins configured; credentials are stored outside the Git repository')
