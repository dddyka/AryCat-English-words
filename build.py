"""Build a signed APK from source, using Android SDK build tools and JDK or ECJ."""
import os, subprocess, shutil, zipfile, sys
from pathlib import Path
from xml.etree import ElementTree as ET
os.chdir(Path(__file__).resolve().parent)
android=Path(os.environ["ANDROID_JAR"]).resolve()
bt=Path(os.environ["BUILD_TOOLS"]).resolve()
suffix=".exe" if os.name=="nt" else ""
def java_tool(name):
    return Path(os.environ["JAVA_HOME"])/"bin"/(name+suffix) if "JAVA_HOME" in os.environ else name
def run(*args):
    subprocess.run([str(x) for x in args], check=True)
out=Path("build")
out.mkdir(exist_ok=True)
for name in ("gen","cls"):
    if (out/name).exists():shutil.rmtree(out/name)
    (out/name).mkdir()
java=java_tool("java")
aapt=bt/("aapt2"+suffix)
run(aapt,"compile","--dir","res","-o",out/"res.zip")
run(aapt,"link","--java",out/"gen","-I",android,"--manifest","AndroidManifest.xml","-A","assets","-o",out/"base.apk",out/"res.zip")
sources=sorted(Path("src").glob("*.java"))+sorted((out/"gen").rglob("*.java"))
if "ECJ_JAR" in os.environ:
    compiler=[java,"-jar",os.environ["ECJ_JAR"],"-1.8","-proc:none","-warn:none"]
else:
    compiler=[java_tool("javac"),"-source","8","-target","8"]
run(*compiler,"-encoding","UTF-8","-classpath",android,"-d",out/"cls",*sources)
run(java,"-cp",bt/"lib/d8.jar","com.android.tools.r8.D8","--lib",android,"--min-api","26","--output",out,*sorted((out/"cls").rglob("*.class")))
with zipfile.ZipFile(out/"base.apk","a") as z:z.write(out/"classes.dex","classes.dex")
run(bt/("zipalign"+suffix),"-f","4",out/"base.apk",out/"aligned.apk")
version=ET.parse("AndroidManifest.xml").getroot().get("{http://schemas.android.com/apk/res/android}versionName")
apk=out/("AryCat-"+version+".apk")
def sign(*a):run(java,"-jar",bt/"lib/apksigner.jar",*a)
sign("sign","--ks",os.environ["ARY_KEY"],"--ks-pass","env:ARY_PASS","--v4-signing-enabled","false","--out",apk,out/"aligned.apk")
sign("verify","--verbose","--print-certs",apk)
run(bt/("zipalign"+suffix),"-c","4",apk)
run(bt/("aapt"+suffix),"dump","badging",apk)
