using System; using System.Drawing; using System.Runtime.InteropServices;
public class WinCap {
 [StructLayout(LayoutKind.Sequential)] public struct RECT { public int L,T,R,B; }
 [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out RECT r);
 [DllImport("user32.dll")] public static extern bool PrintWindow(IntPtr h, IntPtr hdc, uint flags);
 [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
 public static string Cap(IntPtr h, string path){
  RECT r; GetWindowRect(h, out r); int w=r.R-r.L, hh=r.B-r.T; if(w<=0||hh<=0) return "bad rect";
  using(var bmp=new Bitmap(w,hh)){ using(var g=Graphics.FromImage(bmp)){ IntPtr hdc=g.GetHdc(); bool ok=PrintWindow(h,hdc,2); g.ReleaseHdc(hdc); } bmp.Save(path); return w+"x"+hh+" ok="+ok; }
 }
}
