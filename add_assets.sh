#!/bin/bash
# Script to add all assets in the assets folder to the SVN repository

# svn config
PLUGINSLUG="payos"
SVNPATH="/tmp/$PLUGINSLUG" # path to a temp SVN repo. No trailing slash required and don't add trunk.
SVNURL="http://plugins.svn.wordpress.org/payos" # Remote SVN repo on wordpress.org, with no trailing slash
SVNUSER="locbt" # your svn username

# Directory containing the assets to be added
ASSETS_DIR="assets"

echo "Creating local copy of SVN repo ..."
svn co $SVNURL $SVNPATH

echo "Copying assets to assets directory in SVN"
cp -r $ASSETS_DIR/* $SVNPATH/assets/

echo "Adding assets to SVN"
cd $SVNPATH/assets/
svn add --force .

echo "Committing assets to SVN"
svn commit --username=$SVNUSER -m "Add assets to assets directory"

echo "Removing temporary directory $SVNPATH"
rm -fr $SVNPATH/

echo "*** ASSETS HAVE BEEN ADDED TO SVN! ***"