package pl.bartidsigma.foxquest;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;
public class MainActivity extends BridgeActivity {
  @Override public void onCreate(Bundle b){ registerPlugin(FoxPlugin.class); super.onCreate(b); }
}
