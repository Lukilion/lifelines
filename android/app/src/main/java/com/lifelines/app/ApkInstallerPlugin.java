package com.lifelines.app;

import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;

@CapacitorPlugin(name = "ApkInstaller")
public class ApkInstallerPlugin extends Plugin {
    private static final String RELEASE_URL_PREFIX =
        "https://github.com/Lukilion/lifelines/releases/download/";
    private static final long MAX_APK_BYTES = 500L * 1024L * 1024L;

    @PluginMethod
    public void installFromUrl(PluginCall call) {
        String downloadUrl = call.getString("url");
        String expectedDigest = call.getString("sha256");
        if (downloadUrl == null || !downloadUrl.startsWith(RELEASE_URL_PREFIX)) {
            call.reject("Only Life Lines GitHub release downloads are allowed.");
            return;
        }

        new Thread(() -> downloadAndInstall(call, downloadUrl, expectedDigest)).start();
    }

    private void downloadAndInstall(
        PluginCall call,
        String downloadUrl,
        String expectedDigest
    ) {
        File apkFile = new File(getContext().getCacheDir(), "lifelines-update.apk");
        HttpURLConnection connection = null;
        try {
            connection = (HttpURLConnection) new URL(downloadUrl).openConnection();
            connection.setInstanceFollowRedirects(true);
            connection.setConnectTimeout(20000);
            connection.setReadTimeout(60000);
            connection.setRequestProperty("Accept", "application/octet-stream");

            int responseCode = connection.getResponseCode();
            if (responseCode != HttpURLConnection.HTTP_OK) {
                throw new IllegalStateException("APK download returned HTTP " + responseCode);
            }

            long contentLength = connection.getContentLengthLong();
            if (contentLength > MAX_APK_BYTES) {
                throw new IllegalStateException("APK file exceeds the download size limit.");
            }

            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            long totalBytes = 0;
            byte[] buffer = new byte[32768];
            try (
                InputStream input = connection.getInputStream();
                FileOutputStream output = new FileOutputStream(apkFile)
            ) {
                int bytesRead;
                while ((bytesRead = input.read(buffer)) != -1) {
                    totalBytes += bytesRead;
                    if (totalBytes > MAX_APK_BYTES) {
                        throw new IllegalStateException("APK file exceeds the download size limit.");
                    }
                    digest.update(buffer, 0, bytesRead);
                    output.write(buffer, 0, bytesRead);
                }
            }

            String actualDigest = toHex(digest.digest());
            if (expectedDigest != null && !expectedDigest.isEmpty()) {
                String normalizedExpected = expectedDigest.startsWith("sha256:")
                    ? expectedDigest.substring("sha256:".length())
                    : expectedDigest;
                if (!actualDigest.equalsIgnoreCase(normalizedExpected)) {
                    throw new SecurityException("Downloaded APK checksum does not match GitHub.");
                }
            }

            getActivity().runOnUiThread(() -> launchInstaller(call, apkFile));
        } catch (Exception error) {
            apkFile.delete();
            call.reject("Unable to download or verify the APK: " + error.getMessage(), error);
        } finally {
            if (connection != null) connection.disconnect();
        }
    }

    private void launchInstaller(PluginCall call, File apkFile) {
        if (
            Build.VERSION.SDK_INT >= Build.VERSION_CODES.O &&
            !getContext().getPackageManager().canRequestPackageInstalls()
        ) {
            Intent settingsIntent = new Intent(
                Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                Uri.parse("package:" + getContext().getPackageName())
            );
            getActivity().startActivity(settingsIntent);
            JSObject result = new JSObject();
            result.put("status", "permission-required");
            call.resolve(result);
            return;
        }

        Uri apkUri = FileProvider.getUriForFile(
            getContext(),
            getContext().getPackageName() + ".fileprovider",
            apkFile
        );
        Intent installIntent = new Intent(Intent.ACTION_VIEW);
        installIntent.setDataAndType(apkUri, "application/vnd.android.package-archive");
        installIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        installIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        getActivity().startActivity(installIntent);

        JSObject result = new JSObject();
        result.put("status", "installer-opened");
        call.resolve(result);
    }

    private static String toHex(byte[] bytes) {
        StringBuilder output = new StringBuilder(bytes.length * 2);
        for (byte value : bytes) {
            output.append(String.format("%02x", value & 0xff));
        }
        return output.toString();
    }
}
